import type { DirectoryAccess, Plugin, PluginContext } from '../../src/api.ts';
import { DirCommand } from './DirCommand.ts';
import { NodeDirectoryAccess } from './NodeDirectoryAccess.ts';
export default class DirPlugin implements Plugin {
  readonly #directory: DirectoryAccess;
  constructor(directory: DirectoryAccess = new NodeDirectoryAccess()) { this.#directory = directory; }
  activate(ctx: PluginContext): void { ctx.registerCommand(new DirCommand([], this.#directory)); }
}
