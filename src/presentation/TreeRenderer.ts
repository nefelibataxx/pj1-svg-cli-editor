import type { Shape } from '../domain/Shape.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
export class TreeRenderer {
  tree(document: SvgDocument, id?: string): string[] {
    const lines: string[] = [];
    const visit = (shape: Shape, prefix: string, last: boolean): void => {
      lines.push(`${prefix}${last ? '└── ' : '├── '}${shape.summary()}`);
      shape.children.forEach((child, index, children) => visit(child, prefix + (last ? '    ' : '│   '), index === children.length - 1));
    };
    if (id !== undefined) {
      const root = document.find(id); lines.push(root.summary());
      root.children.forEach((child, i, children) => visit(child, '', i === children.length - 1));
    } else {
      lines.push(`svg (${document.width}x${document.height})`);
      document.children.forEach((child, i, children) => visit(child, '', i === children.length - 1));
    }
    return lines;
  }
  show(document: SvgDocument, id: string): string[] {
    const shape = document.find(id);
    return [`${shape.tag}#${shape.id}  parent=${document.parentLabel(shape)}`, ...Object.entries(shape.attributes).map(([k, v]) => `  ${k}=${v}`), ...(shape.text === undefined ? [] : [`  text=${JSON.stringify(shape.text)}`])];
  }
}
