import type { Shape } from '../domain/Shape.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
export interface ShapeCreation { create(type: string, id: string, params: string[]): Shape }
export interface BuiltinServices {
  factory: ShapeCreation;
  set(document: SvgDocument, id: string, attribute: string, value: string): void;
  tree(document: SvgDocument, id?: string, saved?: SvgDocument): string[];
  show(document: SvgDocument, id: string): string[];
  help(): string[];
}
