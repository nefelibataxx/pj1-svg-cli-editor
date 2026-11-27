import type { Shape } from '../domain/Shape.ts';
export interface ShapeInput { tag: string; id: string; attributes: Record<string, string>; text: string; children: readonly Shape[] }
export interface ShapeProvider {
  readonly name: string;
  readonly priority: number;
  create(id: string, params: string[]): Shape;
  supports(input: ShapeInput): boolean;
  restore(input: ShapeInput): Shape;
}
