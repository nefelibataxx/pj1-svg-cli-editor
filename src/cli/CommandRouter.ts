import type { Command } from '../application/Command.ts';
import { ShapeFactory } from '../factory/ShapeFactory.ts';
import { CreateCommand } from '../commands/CreateCommand.ts';
import { DeleteCommand } from '../commands/DeleteCommand.ts';
import { MoveCommand } from '../commands/MoveCommand.ts';
import { ScaleCommand } from '../commands/ScaleCommand.ts';
import { SetCommand } from '../commands/SetCommand.ts';
import { GroupCommand } from '../commands/GroupCommand.ts';
import { UngroupCommand } from '../commands/UngroupCommand.ts';
import { AddToCommand } from '../commands/AddToCommand.ts';
import { FrontCommand } from '../commands/FrontCommand.ts';
import { BackCommand } from '../commands/BackCommand.ts';
import { InitCommand } from '../commands/InitCommand.ts';
import { ReadCommand } from '../commands/ReadCommand.ts';
import { SaveCommand } from '../commands/SaveCommand.ts';
import { CanvasCommand } from '../commands/CanvasCommand.ts';
import { TreeCommand } from '../commands/TreeCommand.ts';
import { ShowCommand } from '../commands/ShowCommand.ts';
import { HelpCommand } from '../commands/HelpCommand.ts';
import { UndoCommand } from '../commands/UndoCommand.ts';
import { RedoCommand } from '../commands/RedoCommand.ts';
export class CommandRouter {
  readonly #commands: Map<string, (args: string[]) => Command>;
  constructor(factory = new ShapeFactory()) {
    // The sole command-name dispatch point. Replace with registration in a later phase.
    this.#commands = new Map([
      ['create', args => new CreateCommand(args, factory)], ['delete', args => new DeleteCommand(args)],
      ['move', args => new MoveCommand(args)], ['scale', args => new ScaleCommand(args)],
      ['set', args => new SetCommand(args)], ['group', args => new GroupCommand(args)],
      ['ungroup', args => new UngroupCommand(args)], ['addto', args => new AddToCommand(args)],
      ['front', args => new FrontCommand(args)], ['back', args => new BackCommand(args)],
      ['init', args => new InitCommand(args)], ['read', args => new ReadCommand(args)],
      ['save', args => new SaveCommand(args)], ['canvas', args => new CanvasCommand(args)],
      ['tree', args => new TreeCommand(args)], ['show', args => new ShowCommand(args)],
      ['help', args => new HelpCommand(args)], ['undo', args => new UndoCommand(args)], ['redo', args => new RedoCommand(args)],
    ]);
  }
  parse(tokens: string[]): Command {
    const [name, ...args] = tokens; const builder = this.#commands.get(name);
    if (!builder) throw new Error(`unknown command: ${name}`);
    return builder(args);
  }
}
