import type { BuiltinServices } from '../../src/api.ts';
import { Command } from '../../src/api.ts';
export class HelpCommand extends Command {
  readonly name = 'help';
  readonly help = 'help';
  override get baseline(): boolean { return true; }
  override create(args: string[]): HelpCommand { return new HelpCommand(args, this.#services); }
  readonly #services: BuiltinServices;
  constructor(args: string[], services: BuiltinServices) { super(args); this.#services = services; }
  override execute(): string[] {
    this.args.count(0);
    return [
      'init [w h] | read <file.svg> | save [file.svg] | canvas [w h]',
      'create rect <id> <x> <y> <w> <h> [fill] [in <containerId>]',
      'create circle <id> <cx> <cy> <r> [fill] [in <containerId>]',
      'create ellipse <id> <cx> <cy> <rx> <ry> [fill] [in <containerId>]',
      'create line <id> <x1> <y1> <x2> <y2> [stroke] [in <containerId>]',
      'create text <id> <x> <y> "content" [in <containerId>]',
      'create g <id> [in <containerId>]',
      'delete <id> | move <id> <dx> <dy> | scale <id> <factor>',
      'set <id> <attr> <value> (fill/stroke/stroke-width; geometry; text content)',
      'group <newGid> <id1> [id2 ...] | ungroup <gid> | addto <gid> <id>',
      'front <id> | back <id> | tree [id] | show <id> | help | undo | redo',
      'Double-quote arguments containing spaces; escape quotes with \\". Lines beginning with # are comments.',
      'Ctrl+D / Ctrl+Z then Enter: end input. --script <file>: replay commands.',
      ...this.#services.help(),
    ];
  }
}
