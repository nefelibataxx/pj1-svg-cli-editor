import { Command } from '../application/Command.ts';
import type { Session } from '../application/Session.ts';
export class SaveCommand extends Command {
  override execute(session: Session): string[] { this.args.count(0, 1); return session.save(this.args.values[0]); }
}
