import { ExtensionRegistry } from '../extensions/ExtensionRegistry.ts';
import type { Plugin, PluginManifest } from '../extensions/PluginContext.ts';
export class PluginRegistrar {
  readonly #registry: ExtensionRegistry;
  constructor(registry: ExtensionRegistry) { this.#registry = registry; }
  async install(plugin: Plugin, manifest: PluginManifest, options: Record<string, unknown> = {}): Promise<string[]> {
    const pending = new ExtensionRegistry();
    try {
      if (!plugin || typeof plugin.activate !== 'function' || !manifest || typeof manifest.name !== 'string') throw new Error('invalid plugin contract');
      await plugin.activate(pending, Object.freeze(structuredClone(options)));
      const actual = pending.names(); const expected: Record<string, string[]> = {};
      for (const key of ['shapes', 'commands', 'decorators', 'attributes'] as const) {
        const values = manifest.contributes?.[key] ?? [];
        if (!Array.isArray(values) || values.some(v => typeof v !== 'string') || new Set(values).size !== values.length) throw new Error('invalid plugin manifest');
        expected[key] = [...values].sort();
      }
      if (Object.keys(manifest.contributes ?? {}).some(key => !(key in actual))) throw new Error('invalid plugin manifest category');
      if (JSON.stringify(actual) !== JSON.stringify(expected)) return [`error: plugin manifest mismatch: ${manifest.name} (declared: ${JSON.stringify(expected)}, registered: ${JSON.stringify(actual)})`];
      this.#registry.commit(pending); return [];
    } catch (error) {
      const reason = String(error instanceof Error ? error.message : error).replace(/[\r\n]+/g, ' ');
      return [reason.startsWith('duplicate registration:') ? `error: ${reason}` : `error: plugin failed to activate: ${manifest?.name ?? 'unknown'} (${reason})`];
    }
  }
}
