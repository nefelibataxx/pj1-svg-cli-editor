import { EditCommand } from '../../src/api.ts';
import type { SvgDocument } from '../../src/api.ts';
export class DeleteCommand extends EditCommand {
  readonly name = 'delete';
  readonly help = 'delete';
  override get baseline(): boolean { return true; }
  override create(args: string[]): DeleteCommand { return new DeleteCommand(args); }
  override apply(document: SvgDocument): string {
    this.args.count(1); const id = this.args.at(0); const shape = document.find(id); document.delete(id); return `${shape.tag}#${id} deleted`;
  }
}
