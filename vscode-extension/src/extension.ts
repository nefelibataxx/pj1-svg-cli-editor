import * as vscode from 'vscode';
import { SvgFileDecorationProvider } from './SvgFileDecorationProvider.js';
import { SvgDocumentSymbolProvider } from './SvgDocumentSymbolProvider.js';
export function activate(context: vscode.ExtensionContext) {
  const decoration = new SvgFileDecorationProvider(), outline = new SvgDocumentSymbolProvider();
  context.subscriptions.push(
    vscode.window.registerFileDecorationProvider(decoration),
    vscode.languages.registerDocumentSymbolProvider({ scheme: 'file', pattern: '**/*.[sS][vV][gG]' }, outline, { label: 'PJ1 SVG Outline' }),
  );
  return { decoration, outline };
}
