import { Command } from '../application/Command.ts';
import type { Session } from '../application/Session.ts';
import { TreeRenderer } from '../presentation/TreeRenderer.ts';
export class ShowCommand extends Command {
  override execute(session: Session): string[] { this.args.count(1); return new TreeRenderer().show(session.document(), this.args.at(0)); }
}
