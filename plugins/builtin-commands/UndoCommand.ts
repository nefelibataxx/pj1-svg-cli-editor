import { Command } from '../../src/api.ts';
import type { Session } from '../../src/api.ts';
export class UndoCommand extends Command {
  readonly name = 'undo';
  readonly help = 'undo';
  override get baseline(): boolean { return true; }
  override create(args: string[]): UndoCommand { return new UndoCommand(args); }
  override execute(session: Session): string[] { this.args.count(0); return session.undo(); }
}
