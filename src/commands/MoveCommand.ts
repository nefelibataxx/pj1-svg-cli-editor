import { EditCommand } from '../application/EditCommand.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
export class MoveCommand extends EditCommand {
  override apply(document: SvgDocument): string {
    this.args.count(3); const shape = document.find(this.args.at(0)); const dx = this.args.number(1), dy = this.args.number(2); shape.move(dx, dy); return `${shape.tag}#${shape.id} moved by (${dx},${dy})`;
  }
}
