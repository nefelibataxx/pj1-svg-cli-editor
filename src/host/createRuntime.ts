import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ExtensionRegistry } from '../extensions/ExtensionRegistry.ts';
import { PluginRegistrar } from './PluginRegistrar.ts';
import { PluginLoader } from './PluginLoader.ts';
import { ShapeFactory } from '../factory/ShapeFactory.ts';
import { SvgCodec } from '../infrastructure/SvgCodec.ts';
import { FileDocumentStore } from '../infrastructure/FileDocumentStore.ts';
import { Session } from '../application/Session.ts';
import { TreeRenderer } from '../presentation/TreeRenderer.ts';
import { Cli } from '../cli/Cli.ts';
import BuiltinShapesPlugin from '../../plugins/builtin-shapes/index.ts';
import BuiltinCommandsPlugin from '../../plugins/builtin-commands/index.ts';
import { installCodePlugins } from './codePlugins.ts';
import type { BuiltinServices } from '../extensions/BuiltinServices.ts';
import type { PluginManifest } from '../extensions/PluginContext.ts';
export async function createRuntime(mode: 'code' | 'none' | 'config' = 'code', config?: string) {
  const registry = new ExtensionRegistry(), registrar = new PluginRegistrar(registry);
  const factory = new ShapeFactory(registry), codec = new SvgCodec(factory), renderer = new TreeRenderer(registry);
  const manifest = (name: string): PluginManifest => JSON.parse(fs.readFileSync(fileURLToPath(new URL(`../../plugins/${name}/package.json`, import.meta.url)), 'utf8'));
  const services: BuiltinServices = { factory, set: (doc, id, attr, value) => registry.set(doc, id, attr, value), tree: (doc,id,saved) => renderer.tree(doc,id,saved), show: (doc,id) => renderer.show(doc,id), help: () => registry.commands.filter(c => !c.baseline).map(c => c.help) };
  const errors = [...await registrar.install(new BuiltinShapesPlugin(), manifest('builtin-shapes')), ...await registrar.install(new BuiltinCommandsPlugin(services), manifest('builtin-commands'))];
  if (mode === 'code') errors.push(...await installCodePlugins(registrar));
  if (mode === 'config') errors.push(...await new PluginLoader(registrar).load(config!));
  const session = new Session(new FileDocumentStore(codec), registry);
  return { registry, registrar, factory, codec, renderer, session, cli: new Cli(session), errors };
}
