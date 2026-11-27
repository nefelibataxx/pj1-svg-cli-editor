import { Command } from '../../src/api.ts';
import type { Session } from '../../src/api.ts';
export class ReadCommand extends Command {
  readonly name = 'read';
  readonly help = 'read';
  override get baseline(): boolean { return true; }
  override create(args: string[]): ReadCommand { return new ReadCommand(args); }
  override execute(session: Session): string[] { this.args.count(1); return session.read(this.args.at(0)); }
}
