import type { BuiltinServices } from '../../src/api.ts';
import { Command } from '../../src/api.ts';
import type { Session } from '../../src/api.ts';
export class TreeCommand extends Command {
  readonly name = 'tree';
  readonly help = 'tree';
  override get baseline(): boolean { return true; }
  override create(args: string[]): TreeCommand { return new TreeCommand(args, this.#services); }
  readonly #services: BuiltinServices;
  constructor(args: string[], services: BuiltinServices) { super(args); this.#services = services; }
  override execute(session: Session): string[] { this.args.count(0, 1); return this.#services.tree(session.document(), this.args.values[0], session.saved()); }
}
