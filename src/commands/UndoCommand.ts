import { Command } from '../application/Command.ts';
import type { Session } from '../application/Session.ts';
export class UndoCommand extends Command {
  override execute(session: Session): string[] { this.args.count(0); return session.undo(); }
}
