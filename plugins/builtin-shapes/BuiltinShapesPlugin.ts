import { Rect } from './Rect.ts';
import { Circle } from './Circle.ts';
import { Ellipse } from './Ellipse.ts';
import { Line } from './Line.ts';
import { Text } from './Text.ts';
import { PrimitiveProvider } from './PrimitiveProvider.ts';
import { GroupProvider } from './GroupProvider.ts';
import type { Plugin, PluginContext } from '../../src/api.ts';
export default class BuiltinShapesPlugin implements Plugin {
  activate(ctx: PluginContext): void {
    ctx.registerShape(new PrimitiveProvider('rect', ['x','y','width','height'], 4, (id,n,a) => new Rect(id,n[0],n[1],n[2],n[3],a), 'fill'));
    ctx.registerShape(new PrimitiveProvider('circle', ['cx','cy','r'], 3, (id,n,a) => new Circle(id,n[0],n[1],n[2],a), 'fill'));
    ctx.registerShape(new PrimitiveProvider('ellipse', ['cx','cy','rx','ry'], 4, (id,n,a) => new Ellipse(id,n[0],n[1],n[2],n[3],a), 'fill'));
    ctx.registerShape(new PrimitiveProvider('line', ['x1','y1','x2','y2'], 4, (id,n,a) => new Line(id,n[0],n[1],n[2],n[3],a), 'stroke'));
    ctx.registerShape(new PrimitiveProvider('text', ['x','y'], 3, (id,n,a,text) => new Text(id,n[0],n[1],text,a), undefined, true));
    ctx.registerShape(new GroupProvider());
  }
}
