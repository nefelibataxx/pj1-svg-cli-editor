import { EditCommand } from '../../src/api.ts';
import type { SvgDocument } from '../../src/api.ts';
export class ScaleCommand extends EditCommand {
  readonly name = 'scale';
  readonly help = 'scale';
  override get baseline(): boolean { return true; }
  override create(args: string[]): ScaleCommand { return new ScaleCommand(args); }
  override apply(document: SvgDocument): string {
    this.args.count(2); const shape = document.find(this.args.at(0)); const factor = this.args.number(1); shape.scale(factor); return `${shape.tag}#${shape.id} scaled by ${factor}`;
  }
}
