import { EditCommand } from '../application/EditCommand.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
export class ScaleCommand extends EditCommand {
  override apply(document: SvgDocument): string {
    this.args.count(2); const shape = document.find(this.args.at(0)); const factor = this.args.number(1); shape.scale(factor); return `${shape.tag}#${shape.id} scaled by ${factor}`;
  }
}
