import type { Session } from './Session.ts';
import { Arguments } from './Arguments.ts';
export abstract class Command {
  abstract readonly name: string;
  abstract readonly help: string;
  get baseline(): boolean { return false; }
  abstract create(args: string[]): Command;
  protected readonly args: Arguments;
  constructor(args: string[] = []) { this.args = new Arguments(args); }
  abstract execute(session: Session): string[];
}
