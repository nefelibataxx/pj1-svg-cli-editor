import { Command } from '../application/Command.ts';
import type { Session } from '../application/Session.ts';
export class ReadCommand extends Command {
  override execute(session: Session): string[] { this.args.count(1); return session.read(this.args.at(0)); }
}
