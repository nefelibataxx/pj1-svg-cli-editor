import { Group, type Shape } from '../../src/api.ts';
export class Box extends Group {
  constructor(id: string, children: readonly Shape[], attributes: Record<string,string>={}) {
    super(id,{...attributes,'data-kind':'box'});
    const rect=children.filter(s=>s.id===`${id}-rect`), label=children.filter(s=>s.id===`${id}-label`);
    if(rect.length!==1||rect[0].tag!=='rect'||rect[0].isContainer||label.length!==1||label[0].tag!=='text'||label[0].text===undefined) throw new Error(`invalid box structure: ${id}`);
    children.forEach(child=>this.insert(child));
  }
  override get kind(): string { return 'box'; }
  override get ungroupable(): boolean { return false; }
  override assertDetachable(shape: Shape): void { if([`${this.id}-rect`,`${this.id}-label`].includes(shape.id)) throw new Error(`cannot detach required box part: ${shape.id}`); }
  setFill(value: string): void { this.children.find(s=>s.id===`${this.id}-rect`)!.set('fill',value); }
  setLabel(value: string): void { this.children.find(s=>s.id===`${this.id}-label`)!.set('text',value); }
  override clone(): Box { return new Box(this.id,this.children.map(s=>s.clone()),this.attributes); }
  override summary(): string { return `g#${this.id}`+Object.entries(this.attributes).filter(([key])=>key!=='data-kind').map(([k,v])=>` ${k}=${v}`).join(''); }
}
