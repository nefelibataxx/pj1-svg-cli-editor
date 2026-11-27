import type { Shape } from '../domain/Shape.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
export interface TreeContext { document: SvgDocument; saved?: SvgDocument }
export interface TreeDecorator { readonly name: string; decorate(shape: Shape | undefined, context: TreeContext): string }
