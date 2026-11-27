import { Command } from '../../src/api.ts';
import type { Session } from '../../src/api.ts';
export class RedoCommand extends Command {
  readonly name = 'redo';
  readonly help = 'redo';
  override get baseline(): boolean { return true; }
  override create(args: string[]): RedoCommand { return new RedoCommand(args); }
  override execute(session: Session): string[] { this.args.count(0); return session.redo(); }
}
