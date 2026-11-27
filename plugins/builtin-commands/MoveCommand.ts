import { EditCommand } from '../../src/api.ts';
import type { SvgDocument } from '../../src/api.ts';
export class MoveCommand extends EditCommand {
  readonly name = 'move';
  readonly help = 'move';
  override get baseline(): boolean { return true; }
  override create(args: string[]): MoveCommand { return new MoveCommand(args); }
  override apply(document: SvgDocument): string {
    this.args.count(3); const shape = document.find(this.args.at(0)); const dx = this.args.number(1), dy = this.args.number(2); shape.move(dx, dy); return `${shape.tag}#${shape.id} moved by (${dx},${dy})`;
  }
}
