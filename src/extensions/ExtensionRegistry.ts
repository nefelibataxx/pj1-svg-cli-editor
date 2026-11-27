import type { ShapeProvider } from './ShapeProvider.ts';
import type { TreeDecorator } from './TreeDecorator.ts';
import type { AttributeHandler } from './AttributeHandler.ts';
import type { Command } from '../application/Command.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
export class ExtensionRegistry {
  readonly #shapes = new Map<string, ShapeProvider>();
  readonly #commands = new Map<string, Command>();
  readonly #decorators = new Map<string, TreeDecorator>();
  readonly #attributes = new Map<string, AttributeHandler>();
  get shapes(): readonly ShapeProvider[] { return [...this.#shapes.values()]; }
  get commands(): readonly Command[] { return [...this.#commands.values()]; }
  get decorators(): readonly TreeDecorator[] { return [...this.#decorators.values()]; }
  get attributes(): readonly AttributeHandler[] { return [...this.#attributes.values()]; }
  commit(batch: ExtensionRegistry): void {
    const lists = [[this.#shapes, batch.#shapes, 'shapes'], [this.#commands, batch.#commands, 'commands'], [this.#decorators, batch.#decorators, 'decorators'], [this.#attributes, batch.#attributes, 'attributes']] as const;
    for (const [current, pending, category] of lists) for (const name of pending.keys()) if (current.has(name)) throw new Error(`duplicate registration: ${category}/${name}`);
    for (const [name, item] of batch.#shapes) this.#shapes.set(name, item);
    for (const [name, item] of batch.#commands) this.#commands.set(name, item);
    for (const [name, item] of batch.#decorators) this.#decorators.set(name, item);
    for (const [name, item] of batch.#attributes) this.#attributes.set(name, item);
  }
  private add<T extends { readonly name: string }>(category: string, map: Map<string, T>, item: T, methods: string[]): void {
    if (!item || typeof item.name !== 'string' || !item.name || /\s/.test(item.name) || methods.some(key => typeof (item as unknown as Record<string, unknown>)[key] !== 'function')) throw new Error(`invalid extension contract: ${category}`);
    if (map.has(item.name)) throw new Error(`duplicate registration: ${category}/${item.name}`);
    map.set(item.name, item);
  }
  registerShape(item: ShapeProvider): void { if (!Number.isFinite(item?.priority)) throw new Error('invalid extension contract: shapes'); this.add('shapes', this.#shapes, item, ['create', 'supports', 'restore']); }
  registerCommand(item: Command): void { if (typeof item?.help !== 'string') throw new Error('invalid extension contract: commands'); this.add('commands', this.#commands, item, ['create', 'execute']); }
  registerDecorator(item: TreeDecorator): void { this.add('decorators', this.#decorators, item, ['decorate']); }
  registerAttribute(item: AttributeHandler): void { this.add('attributes', this.#attributes, item, ['handles', 'apply']); }
  names(): Record<string, string[]> { return { shapes: this.shapes.map(x => x.name).sort(), commands: this.commands.map(x => x.name).sort(), decorators: this.decorators.map(x => x.name).sort(), attributes: this.attributes.map(x => x.name).sort() }; }
  set(document: SvgDocument, id: string, attribute: string, value: string): void {
    const shape = document.find(id);
    const handlers = this.attributes.filter(handler => {
      const before = document.fingerprint(); const result = handler.handles(shape, attribute);
      if (document.fingerprint() !== before) throw new Error(`attribute handler mutated during handles: ${handler.name}`);
      return result;
    });
    if (handlers.length > 1) throw new Error(`conflicting attribute handlers: ${handlers.map(h => h.name).join(', ')}`);
    if (handlers.length) handlers[0].apply(shape, attribute, value, document); else shape.set(attribute, value);
  }
}
