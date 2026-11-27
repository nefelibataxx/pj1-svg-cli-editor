import type { Session } from './Session.ts';
import { Arguments } from './Arguments.ts';
export abstract class Command {
  protected readonly args: Arguments;
  constructor(args: string[] = []) { this.args = new Arguments(args); }
  abstract execute(session: Session): string[];
}
