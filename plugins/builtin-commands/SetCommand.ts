import type { BuiltinServices } from '../../src/api.ts';
import { EditCommand } from '../../src/api.ts';
import type { SvgDocument } from '../../src/api.ts';
export class SetCommand extends EditCommand {
  readonly name = 'set';
  readonly help = 'set';
  override get baseline(): boolean { return true; }
  override create(args: string[]): SetCommand { return new SetCommand(args, this.#services); }
  readonly #services: BuiltinServices;
  constructor(args: string[], services: BuiltinServices) { super(args); this.#services = services; }
  override apply(document: SvgDocument): string {
    this.args.count(3); const shape = document.find(this.args.at(0)); const attr = this.args.at(1), value = this.args.at(2); this.#services.set(document, shape.id, attr, value); return `${shape.tag}#${shape.id} updated: ${attr}=${JSON.stringify(value)}`;
  }
}
