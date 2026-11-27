export interface DirectoryEntry { readonly name: string; readonly kind: 'directory' | 'file' | 'symlink' | 'other' }
export interface DirectoryAccess { currentDirectory(): string; read(directory: string): readonly DirectoryEntry[] }
