import { EditCommand } from '../application/EditCommand.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
export class GroupCommand extends EditCommand {
  override apply(document: SvgDocument): string {
    if (this.args.length < 2) throw new Error('group requires a new id and at least one shape'); const group = document.group(this.args.at(0), this.args.values.slice(1)); return `g#${group.id} created with ${group.children.length} children`;
  }
}
