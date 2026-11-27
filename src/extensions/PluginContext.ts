import type { ShapeProvider } from './ShapeProvider.ts';
import type { TreeDecorator } from './TreeDecorator.ts';
import type { AttributeHandler } from './AttributeHandler.ts';
import type { Command } from '../application/Command.ts';
export interface PluginContext {
  registerShape(provider: ShapeProvider): void;
  registerCommand(command: Command): void;
  registerDecorator(decorator: TreeDecorator): void;
  registerAttribute(handler: AttributeHandler): void;
}
export interface Plugin { activate(context: PluginContext, options: Readonly<Record<string, unknown>>): void | Promise<void> }
export interface PluginManifest { name: string; contributes?: Partial<Record<'shapes' | 'commands' | 'decorators' | 'attributes', string[]>> }
