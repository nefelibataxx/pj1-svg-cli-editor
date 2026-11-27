import type { Shape } from '../domain/Shape.ts';
export interface ShapeProvider {
  keys: string[];
  size: number;
  optional?: string;
  text?: boolean;
  build(id: string, numbers: number[], attributes: Record<string, string>, text: string): Shape;
}
