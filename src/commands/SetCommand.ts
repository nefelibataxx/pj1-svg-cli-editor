import { EditCommand } from '../application/EditCommand.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
export class SetCommand extends EditCommand {
  override apply(document: SvgDocument): string {
    this.args.count(3); const shape = document.find(this.args.at(0)); const attr = this.args.at(1), value = this.args.at(2); shape.set(attr, value); return `${shape.tag}#${shape.id} updated: ${attr}=${JSON.stringify(value)}`;
  }
}
