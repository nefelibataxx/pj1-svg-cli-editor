import { Command } from '../../src/api.ts';
import type { Session } from '../../src/api.ts';
export class CanvasCommand extends Command {
  readonly name = 'canvas';
  readonly help = 'canvas';
  override get baseline(): boolean { return true; }
  override create(args: string[]): CanvasCommand { return new CanvasCommand(args); }
  override execute(session: Session): string[] { this.args.count(0, 2); return this.args.length ? session.canvas(this.args.number(0), this.args.number(1)) : session.canvas(); }
}
