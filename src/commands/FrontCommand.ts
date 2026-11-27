import { EditCommand } from '../application/EditCommand.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
export class FrontCommand extends EditCommand {
  override apply(document: SvgDocument): string {
    this.args.count(1); const id = this.args.at(0); document.reorder(id, true); return `${id} moved to front`;
  }
}
