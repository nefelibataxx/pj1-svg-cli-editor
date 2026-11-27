import { EditCommand } from '../../src/api.ts';
import type { SvgDocument } from '../../src/api.ts';
export class FrontCommand extends EditCommand {
  readonly name = 'front';
  readonly help = 'front';
  override get baseline(): boolean { return true; }
  override create(args: string[]): FrontCommand { return new FrontCommand(args); }
  override apply(document: SvgDocument): string {
    this.args.count(1); const id = this.args.at(0); document.reorder(id, true); return `${id} moved to front`;
  }
}
