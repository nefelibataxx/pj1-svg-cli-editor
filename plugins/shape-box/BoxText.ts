import { GeometryShape } from '../../src/api.ts';
export class BoxText extends GeometryShape {
  #content: string;
  constructor(id: string,x: number,y: number,content: string,attrs: Record<string,string>={}) { super(id,{x,y},['x'],['y'],[],attrs); this.#content=content; }
  override get tag(): string { return 'text'; }
  override get text(): string { return this.#content; }
  override set(attr: string,value: string): void { if(attr==='text') this.#content=value; else super.set(attr,value); }
  override clone(): BoxText { const g=this.geometry; return new BoxText(this.id,g.x,g.y,this.#content,this.attributes); }
}
