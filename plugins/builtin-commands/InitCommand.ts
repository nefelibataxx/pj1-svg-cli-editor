import { Command } from '../../src/api.ts';
import type { Session } from '../../src/api.ts';
export class InitCommand extends Command {
  readonly name = 'init';
  readonly help = 'init';
  override get baseline(): boolean { return true; }
  override create(args: string[]): InitCommand { return new InitCommand(args); }
  override execute(session: Session): string[] { this.args.count(0, 2); return session.init(this.args.length ? this.args.number(0) : 800, this.args.length ? this.args.number(1) : 600); }
}
