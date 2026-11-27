import * as vscode from 'vscode';
export class SvgFileDecorationProvider implements vscode.FileDecorationProvider {
  async provideFileDecoration(uri: vscode.Uri, token: vscode.CancellationToken): Promise<vscode.FileDecoration | undefined> {
    if (token.isCancellationRequested || !uri.path.toLowerCase().endsWith('.svg')) return undefined;
    try {
      const stat = await vscode.workspace.fs.stat(uri);
      if (token.isCancellationRequested || (stat.type & vscode.FileType.Directory) || !(stat.type & vscode.FileType.File)) return undefined;
      const decoration = new vscode.FileDecoration('[]', 'SVG document'); decoration.propagate = false; return decoration;
    } catch { return undefined; }
  }
}
