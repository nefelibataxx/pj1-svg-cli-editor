import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import type { Plugin, PluginManifest } from '../extensions/PluginContext.ts';
import { PluginRegistrar } from './PluginRegistrar.ts';
export class PluginLoader {
  readonly #registrar: PluginRegistrar;
  constructor(registrar: PluginRegistrar) { this.#registrar = registrar; }
  async load(configFile: string): Promise<string[]> {
    let entries: { module: string; enabled?: boolean; options?: Record<string, unknown> }[];
    try {
      const config: unknown = JSON.parse(fs.readFileSync(configFile, 'utf8'));
      if (!config || typeof config !== 'object' || !('plugins' in config) || !Array.isArray(config.plugins)) throw new Error();
      entries = config.plugins;
      for (const e of entries) if (!e || typeof e !== 'object' || typeof e.module !== 'string' || !e.module || (e.enabled !== undefined && typeof e.enabled !== 'boolean') || (e.options !== undefined && (!e.options || typeof e.options !== 'object' || Array.isArray(e.options)))) throw new Error();
    } catch { return ['error: invalid plugin config']; }
    const errors: string[] = [];
    for (const entry of entries) if (entry.enabled !== false) errors.push(...await this.loadModule(entry.module, configFile, entry.options));
    return errors;
  }
  async loadModule(module: string, configFile: string, options: Record<string, unknown> = {}): Promise<string[]> {
    let resolved: string;
    try { resolved = createRequire(path.resolve(configFile)).resolve(module); }
    catch { return [`error: plugin not found: ${module}`]; }
    let name = module;
    try {
      let directory = path.dirname(resolved);
      while (!fs.existsSync(path.join(directory, 'package.json'))) { const parent = path.dirname(directory); if (parent === directory) throw new Error('plugin package.json not found'); directory = parent; }
      const manifest = JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8')) as PluginManifest; name = manifest.name ?? module;
      const loaded = await import(pathToFileURL(resolved).href);
      if (loaded.default === undefined) return [`error: plugin has no default export: ${module}`];
      const plugin = typeof loaded.default === 'function' ? new loaded.default() as Plugin : loaded.default as Plugin;
      return this.#registrar.install(plugin, manifest, options);
    } catch (error) { return [`error: plugin failed to activate: ${name} (${String(error instanceof Error ? error.message : error).replace(/[\r\n]+/g, ' ')})`]; }
  }
}
