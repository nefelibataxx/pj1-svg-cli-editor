import * as vscode from 'vscode';
import { SvgOutlineParser } from './SvgOutlineParser.js';
import type { OutlineNode } from './OutlineNode.js';
export class SvgDocumentSymbolProvider implements vscode.DocumentSymbolProvider {
  readonly #parser = new SvgOutlineParser();
  provideDocumentSymbols(document: vscode.TextDocument, token: vscode.CancellationToken): vscode.DocumentSymbol[] {
    if (token.isCancellationRequested) return [];
    const convert = (node: OutlineNode): vscode.DocumentSymbol => {
      const symbol = new vscode.DocumentSymbol(node.name, '', vscode.SymbolKind.Object,
        new vscode.Range(document.positionAt(node.start), document.positionAt(node.end)),
        new vscode.Range(document.positionAt(node.selectionStart), document.positionAt(node.selectionEnd)));
      symbol.children = node.children.map(convert); return symbol;
    };
    return this.#parser.parse(document.getText()).map(convert);
  }
}
