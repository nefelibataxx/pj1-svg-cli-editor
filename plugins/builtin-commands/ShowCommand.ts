import type { BuiltinServices } from '../../src/api.ts';
import { Command } from '../../src/api.ts';
import type { Session } from '../../src/api.ts';
export class ShowCommand extends Command {
  readonly name = 'show';
  readonly help = 'show';
  override get baseline(): boolean { return true; }
  override create(args: string[]): ShowCommand { return new ShowCommand(args, this.#services); }
  readonly #services: BuiltinServices;
  constructor(args: string[], services: BuiltinServices) { super(args); this.#services = services; }
  override execute(session: Session): string[] { this.args.count(1); return this.#services.show(session.document(), this.args.at(0)); }
}
