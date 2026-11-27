import { GeometryShape } from '../../src/api.ts';
export class BoxRect extends GeometryShape {
  constructor(id: string,x: number,y: number,width: number,height: number,attrs: Record<string,string>={}) { super(id,{x,y,width,height},['x'],['y'],['width','height'],attrs); }
  override get tag(): string { return 'rect'; }
  override clone(): BoxRect { const g=this.geometry; return new BoxRect(this.id,g.x,g.y,g.width,g.height,this.attributes); }
}
