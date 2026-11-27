import type { Command } from '../application/Command.ts';
import { ExtensionRegistry } from '../extensions/ExtensionRegistry.ts';
export class CommandRouter {
  readonly #registry: ExtensionRegistry;
  constructor(registry: ExtensionRegistry) { this.#registry = registry; }
  parse(tokens: string[]): Command {
    const [name, ...args] = tokens; const provider = this.#registry.commands.find(c => c.name === name);
    if (!provider) throw new Error(`unknown command: ${name}`);
    const command = provider.create(args);
    if (!command || typeof command.execute !== 'function') throw new Error(`invalid command result: ${name}`);
    return command;
  }
}
