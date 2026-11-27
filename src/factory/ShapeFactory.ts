import { Shape } from '../domain/Shape.ts';
import type { ShapeInput, ShapeProvider } from '../extensions/ShapeProvider.ts';
import { ExtensionRegistry } from '../extensions/ExtensionRegistry.ts';
export class ShapeFactory {
  readonly #registry: ExtensionRegistry;
  constructor(registry: ExtensionRegistry) { this.#registry = registry; }
  private check(shape: Shape, id: string): Shape {
    if (!(shape instanceof Shape) || shape.id !== id) throw new Error('invalid shape provider result');
    return shape;
  }
  create(type: string, id: string, params: string[]): Shape {
    const provider = this.#registry.shapes.find(p => p.name === type);
    if (!provider) throw new Error(`unknown shape type: ${type} (is the plugin loaded?)`);
    return this.check(provider.create(id, params), id);
  }
  fromSvg(input: ShapeInput): Shape {
    const providers = this.#registry.shapes.filter(p => p.supports(input)).sort((a, b) => b.priority - a.priority);
    if (!providers.length) throw new Error(`unknown shape type: ${input.tag} (is the plugin loaded?)`);
    const provider: ShapeProvider = providers[0];
    if (providers[1]?.priority === provider.priority) throw new Error(`ambiguous shape provider: ${input.tag}`);
    return this.check(provider.restore(input), input.id);
  }
}
