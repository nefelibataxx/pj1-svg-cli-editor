import type { Shape } from '../domain/Shape.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
import { ExtensionRegistry } from '../extensions/ExtensionRegistry.ts';
export class TreeRenderer {
  readonly #registry: ExtensionRegistry;
  constructor(registry = new ExtensionRegistry()) { this.#registry = registry; }
  tree(current: SvgDocument, id?: string, saved?: SvgDocument): string[] {
    const document = current.clone();
    const labels = (shape?: Shape): string => this.#registry.decorators.map(d => {
      const before = document.fingerprint();
      let label: string;
      try { label = d.decorate(shape, { document, saved }); } catch { throw new Error(`tree decorator failed: ${d.name}`); }
      if (document.fingerprint() !== before || typeof label !== 'string' || /[\r\n]/.test(label)) throw new Error(`invalid tree decorator result: ${d.name}`);
      return label ? ` ${label}` : '';
    }).join('');
    const lines: string[] = [];
    const visit = (shape: Shape, prefix: string, last: boolean): void => {
      lines.push(`${prefix}${last ? '└── ' : '├── '}${shape.summary()}${labels(shape)}`);
      shape.children.forEach((child, index, children) => visit(child, prefix + (last ? '    ' : '│   '), index === children.length - 1));
    };
    if (id !== undefined) {
      const root = document.find(id); lines.push(root.summary() + labels(root));
      root.children.forEach((child, i, children) => visit(child, '', i === children.length - 1));
    } else {
      lines.push(`svg (${document.width}x${document.height})${labels()}`);
      document.children.forEach((child, i, children) => visit(child, '', i === children.length - 1));
    }
    return lines;
  }
  show(document: SvgDocument, id: string): string[] {
    const shape = document.find(id);
    return [`${shape.tag}#${shape.id}  parent=${document.parentLabel(shape)}`, ...Object.entries(shape.attributes).map(([k, v]) => `  ${k}=${v}`), ...(shape.text === undefined ? [] : [`  text=${JSON.stringify(shape.text)}`])];
  }
}
