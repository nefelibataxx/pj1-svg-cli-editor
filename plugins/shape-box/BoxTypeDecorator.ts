import type { TreeDecorator, Shape } from '../../src/api.ts';
import { Box } from './Box.ts';
export class BoxTypeDecorator implements TreeDecorator {
  readonly name='box-type-label';
  decorate(shape: Shape|undefined): string { return shape instanceof Box?'(box)':''; }
}
