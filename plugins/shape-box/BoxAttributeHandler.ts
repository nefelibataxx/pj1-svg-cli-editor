import type { AttributeHandler, Shape } from '../../src/api.ts';
import { Box } from './Box.ts';
export class BoxAttributeHandler implements AttributeHandler {
  readonly name='box-attributes';
  handles(shape: Shape,attribute: string): boolean { return shape instanceof Box&&['fill','label'].includes(attribute); }
  apply(shape: Shape,attribute: string,value: string): void {
    if(!(shape instanceof Box)||!this.handles(shape,attribute)) throw new Error('box attribute contract violated');
    if(attribute==='fill') shape.setFill(value); else shape.setLabel(value);
  }
}
