import type { Shape } from '../domain/Shape.ts';
export class TransformNormalizer {
  apply(shape: Shape, source?: string): void {
    if (!source?.trim()) return;
    let a = 1, x = 0, y = 0; let offset = 0;
    const pattern = /([A-Za-z]+)\s*\(([^)]*)\)/g;
    for (const match of source.matchAll(pattern)) {
      if (source.slice(offset, match.index).replace(/[\s,]+/g, '')) throw new Error(`unsupported transform: ${source}`);
      const args = match[2].trim().split(/[\s,]+/).filter(Boolean).map(Number);
      if (!args.length || args.some(n => !Number.isFinite(n))) throw new Error(`invalid transform: ${source}`);
      if (match[1] === 'translate' && args.length <= 2) { x += a * args[0]; y += a * (args[1] ?? 0); }
      else if (match[1] === 'scale' && args.length <= 2 && (args[1] === undefined || args[0] === args[1]) && args[0] > 0) a *= args[0];
      else throw new Error(`unsupported transform: ${source}; only translate and positive uniform scale are supported`);
      offset = match.index! + match[0].length;
    }
    if (!offset || source.slice(offset).replace(/[\s,]+/g, '')) throw new Error(`unsupported transform: ${source}`);
    shape.scale(a); shape.move(x, y);
  }
}
