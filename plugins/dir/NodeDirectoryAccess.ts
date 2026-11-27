import fs from 'node:fs';
import type { DirectoryAccess, DirectoryEntry } from '../../src/api.ts';
export class NodeDirectoryAccess implements DirectoryAccess {
  currentDirectory(): string { return process.cwd(); }
  read(directory: string): readonly DirectoryEntry[] {
    return fs.readdirSync(directory, { withFileTypes: true }).map(item => ({ name: item.name, kind: item.isDirectory() ? 'directory' : item.isFile() ? 'file' : item.isSymbolicLink() ? 'symlink' : 'other' }));
  }
}
