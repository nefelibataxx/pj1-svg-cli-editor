import { Command, type DirectoryAccess } from '../../src/api.ts';
export class DirCommand extends Command {
  readonly name = 'dir'; readonly help = 'dir — list the current working directory (no arguments)';
  readonly #directory: DirectoryAccess;
  constructor(args: string[], directory: DirectoryAccess) { super(args); this.#directory = directory; }
  override create(args: string[]): DirCommand { return new DirCommand(args, this.#directory); }
  override execute(): string[] {
    this.args.count(0); const directory = this.#directory.currentDirectory();
    try {
      const order = { directory: 0, file: 1, symlink: 2, other: 3 }, label = { directory: 'DIR', file: 'FILE', symlink: 'LINK', other: 'OTHER' };
      const entries = [...this.#directory.read(directory)].filter(e => e.name !== '.' && e.name !== '..').sort((a,b) => order[a.kind] - order[b.kind] || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
      return entries.length ? entries.map(e => `[${label[e.kind]}]  ${e.name}`) : ['(empty directory)'];
    } catch { throw new Error(`cannot read directory: ${directory}`); }
  }
}
