import { CreateCommand } from './CreateCommand.ts';
import { DeleteCommand } from './DeleteCommand.ts';
import { MoveCommand } from './MoveCommand.ts';
import { ScaleCommand } from './ScaleCommand.ts';
import { SetCommand } from './SetCommand.ts';
import { GroupCommand } from './GroupCommand.ts';
import { UngroupCommand } from './UngroupCommand.ts';
import { AddToCommand } from './AddToCommand.ts';
import { FrontCommand } from './FrontCommand.ts';
import { BackCommand } from './BackCommand.ts';
import { InitCommand } from './InitCommand.ts';
import { ReadCommand } from './ReadCommand.ts';
import { SaveCommand } from './SaveCommand.ts';
import { CanvasCommand } from './CanvasCommand.ts';
import { TreeCommand } from './TreeCommand.ts';
import { ShowCommand } from './ShowCommand.ts';
import { HelpCommand } from './HelpCommand.ts';
import { UndoCommand } from './UndoCommand.ts';
import { RedoCommand } from './RedoCommand.ts';
import type { Plugin, PluginContext, BuiltinServices } from '../../src/api.ts';
export default class BuiltinCommandsPlugin implements Plugin {
  readonly #services: BuiltinServices;
  constructor(services: BuiltinServices) { this.#services = services; }
  activate(ctx: PluginContext): void {
    ctx.registerCommand(new CreateCommand([], this.#services.factory));
    ctx.registerCommand(new DeleteCommand([]));
    ctx.registerCommand(new MoveCommand([]));
    ctx.registerCommand(new ScaleCommand([]));
    ctx.registerCommand(new SetCommand([], this.#services));
    ctx.registerCommand(new GroupCommand([]));
    ctx.registerCommand(new UngroupCommand([]));
    ctx.registerCommand(new AddToCommand([]));
    ctx.registerCommand(new FrontCommand([]));
    ctx.registerCommand(new BackCommand([]));
    ctx.registerCommand(new InitCommand([]));
    ctx.registerCommand(new ReadCommand([]));
    ctx.registerCommand(new SaveCommand([]));
    ctx.registerCommand(new CanvasCommand([]));
    ctx.registerCommand(new TreeCommand([], this.#services));
    ctx.registerCommand(new ShowCommand([], this.#services));
    ctx.registerCommand(new HelpCommand([], this.#services));
    ctx.registerCommand(new UndoCommand([]));
    ctx.registerCommand(new RedoCommand([]));
  }
}
