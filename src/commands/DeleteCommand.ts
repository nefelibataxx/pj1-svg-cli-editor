import { EditCommand } from '../application/EditCommand.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
export class DeleteCommand extends EditCommand {
  override apply(document: SvgDocument): string {
    this.args.count(1); const id = this.args.at(0); const shape = document.find(id); document.delete(id); return `${shape.tag}#${id} deleted`;
  }
}
