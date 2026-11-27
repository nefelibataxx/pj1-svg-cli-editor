import { EditCommand } from '../application/EditCommand.ts';
import type { SvgDocument } from '../domain/SvgDocument.ts';
import type { ShapeFactory } from '../factory/ShapeFactory.ts';
export class CreateCommand extends EditCommand {
  readonly #factory: ShapeFactory;
  constructor(args: string[], factory: ShapeFactory) { super(args); this.#factory = factory; }
  override apply(document: SvgDocument): string {
    if (this.args.length < 2) throw new Error('create requires a type and an id');
    const [type, id, ...params] = this.args.values;
    let container: string | undefined;
    if (params.length >= 2 && params.at(-2) === 'in') { container = params.pop(); params.pop(); }
    const shape = this.#factory.create(type, id, params);
    document.add(shape, container);
    return `${shape.tag}#${id} created${container === undefined ? '' : ` in g#${container}`}`;
  }
}
