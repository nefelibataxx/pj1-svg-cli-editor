import { Command } from '../application/Command.ts';
import type { Session } from '../application/Session.ts';
export class InitCommand extends Command {
  override execute(session: Session): string[] { this.args.count(0, 2); return session.init(this.args.length ? this.args.number(0) : 800, this.args.length ? this.args.number(1) : 600); }
}
