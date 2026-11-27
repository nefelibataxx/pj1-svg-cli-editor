import type { SvgDocument } from '../domain/SvgDocument.ts';
import type { Session } from './Session.ts';
import { Command } from './Command.ts';

export abstract class EditCommand extends Command {
  abstract apply(document: SvgDocument): string;
  override execute(session: Session): string[] { return [session.edit(this)]; }
}
