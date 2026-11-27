import { EditCommand } from '../../src/api.ts';
import type { SvgDocument } from '../../src/api.ts';
export class AddToCommand extends EditCommand {
  readonly name = 'addto';
  readonly help = 'addto';
  override get baseline(): boolean { return true; }
  override create(args: string[]): AddToCommand { return new AddToCommand(args); }
  override apply(document: SvgDocument): string {
    this.args.count(2); const gid = this.args.at(0), id = this.args.at(1); document.addto(gid, id); return `${id} moved into g#${gid}`;
  }
}
