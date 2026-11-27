import { EditCommand } from '../application/EditCommand.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
export class AddToCommand extends EditCommand {
  override apply(document: SvgDocument): string {
    this.args.count(2); const gid = this.args.at(0), id = this.args.at(1); document.addto(gid, id); return `${id} moved into g#${gid}`;
  }
}
