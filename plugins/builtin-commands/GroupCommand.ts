import { EditCommand } from '../../src/api.ts';
import type { SvgDocument } from '../../src/api.ts';
export class GroupCommand extends EditCommand {
  readonly name = 'group';
  readonly help = 'group';
  override get baseline(): boolean { return true; }
  override create(args: string[]): GroupCommand { return new GroupCommand(args); }
  override apply(document: SvgDocument): string {
    if (this.args.length < 2) throw new Error('group requires a new id and at least one shape'); const group = document.group(this.args.at(0), this.args.values.slice(1)); return `g#${group.id} created with ${group.children.length} children`;
  }
}
