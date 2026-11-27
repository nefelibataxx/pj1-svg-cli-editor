import { Command } from '../application/Command.ts';
import type { Session } from '../application/Session.ts';
export class CanvasCommand extends Command {
  override execute(session: Session): string[] { this.args.count(0, 2); return this.args.length ? session.canvas(this.args.number(0), this.args.number(1)) : session.canvas(); }
}
