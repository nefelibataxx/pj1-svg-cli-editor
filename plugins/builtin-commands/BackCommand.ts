import { EditCommand } from '../../src/api.ts';
import type { SvgDocument } from '../../src/api.ts';
export class BackCommand extends EditCommand {
  readonly name = 'back';
  readonly help = 'back';
  override get baseline(): boolean { return true; }
  override create(args: string[]): BackCommand { return new BackCommand(args); }
  override apply(document: SvgDocument): string {
    this.args.count(1); const id = this.args.at(0); document.reorder(id, false); return `${id} moved to back`;
  }
}
