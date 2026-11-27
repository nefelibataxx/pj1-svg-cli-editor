import { Arguments, type ShapeInput, type ShapeProvider } from '../../src/api.ts';
import { Box } from './Box.ts';
import { BoxRect } from './BoxRect.ts';
import { BoxText } from './BoxText.ts';
export class BoxProvider implements ShapeProvider {
  readonly name='box'; readonly priority=100; readonly #fill: string;
  constructor(fill='#4a90d9') { this.#fill=fill; }
  create(id: string, params: string[]): Box {
    const a=new Arguments(params); a.count(5); const x=a.number(0), y=a.number(1), w=a.number(2), h=a.number(3);
    return new Box(id,[new BoxRect(`${id}-rect`,x,y,w,h,{fill:this.#fill}),new BoxText(`${id}-label`,x+20,y+h/2+5,a.at(4))]);
  }
  supports(input: ShapeInput): boolean { return input.tag==='g'&&input.attributes['data-kind']==='box'; }
  restore(input: ShapeInput): Box {
    if(input.text.trim()) throw new Error(`invalid box structure: ${input.id}`);
    const attrs={...input.attributes}; delete attrs.id; delete attrs.transform; return new Box(input.id,input.children,attrs);
  }
}
