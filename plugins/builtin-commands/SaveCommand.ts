import { Command } from '../../src/api.ts';
import type { Session } from '../../src/api.ts';
export class SaveCommand extends Command {
  readonly name = 'save';
  readonly help = 'save';
  override get baseline(): boolean { return true; }
  override create(args: string[]): SaveCommand { return new SaveCommand(args); }
  override execute(session: Session): string[] { this.args.count(0, 1); return session.save(this.args.values[0]); }
}
