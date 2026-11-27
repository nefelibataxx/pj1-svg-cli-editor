import type { Shape, TreeDecorator, TreeContext, SvgDocument } from '../../src/api.ts';
export class ModifiedStar implements TreeDecorator {
  readonly name='modified-star';
  #savedStamp=''; readonly #baseline=new Map<string,string>();
  private signature(shape: Shape): string { return JSON.stringify([shape.id,shape.kind,Object.entries(shape.attributes).sort(([a],[b])=>a.localeCompare(b)),shape.text,shape.children.map(s=>this.signature(s))]); }
  private prepare(saved?: SvgDocument): void {
    const stamp=saved?.fingerprint()??'unsaved'; if(stamp===this.#savedStamp) return;
    this.#savedStamp=stamp; this.#baseline.clear(); for(const shape of saved?.all()??[]) this.#baseline.set(shape.id,this.signature(shape));
  }
  decorate(shape: Shape|undefined, context: TreeContext): string {
    this.prepare(context.saved);
    return (shape ? this.#baseline.get(shape.id)!==this.signature(shape) : this.#savedStamp!==context.document.fingerprint())?'*':'';
  }
}
