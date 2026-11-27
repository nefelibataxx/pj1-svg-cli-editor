import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { PluginRegistrar } from './PluginRegistrar.ts';
import StatsPlugin from '../../plugins/stats/index.ts';
import DirPlugin from '../../plugins/dir/index.ts';
import ShapeBoxPlugin from '../../plugins/shape-box/index.ts';
import TreeStarPlugin from '../../plugins/tree-star/index.ts';
export async function installCodePlugins(registrar: PluginRegistrar): Promise<string[]> {
  const manifest = (name: string) => JSON.parse(fs.readFileSync(fileURLToPath(new URL(`../../plugins/${name}/package.json`, import.meta.url)), 'utf8'));
  return [...await registrar.install(new StatsPlugin(), manifest('stats')), ...await registrar.install(new DirPlugin(), manifest('dir')), ...await registrar.install(new ShapeBoxPlugin(), manifest('shape-box')), ...await registrar.install(new TreeStarPlugin(), manifest('tree-star'))];
}
