import { Command } from '../application/Command.ts';
import type { Session } from '../application/Session.ts';
import { TreeRenderer } from '../presentation/TreeRenderer.ts';
export class TreeCommand extends Command {
  override execute(session: Session): string[] { this.args.count(0, 1); return new TreeRenderer().tree(session.document(), this.args.values[0]); }
}
