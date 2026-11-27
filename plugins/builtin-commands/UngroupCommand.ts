import { EditCommand } from '../../src/api.ts';
import type { SvgDocument } from '../../src/api.ts';
export class UngroupCommand extends EditCommand {
  readonly name = 'ungroup';
  readonly help = 'ungroup';
  override get baseline(): boolean { return true; }
  override create(args: string[]): UngroupCommand { return new UngroupCommand(args); }
  override apply(document: SvgDocument): string {
    this.args.count(1); const id = this.args.at(0); document.ungroup(id); return `g#${id} ungrouped`;
  }
}
