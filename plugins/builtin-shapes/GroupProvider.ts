import { Group, type ShapeInput, type ShapeProvider } from '../../src/api.ts';
export class GroupProvider implements ShapeProvider {
  readonly name = 'g'; readonly priority = 0;
  create(id: string, params: string[]): Group { if (params.length) throw new Error('invalid parameters for g'); return new Group(id); }
  supports(input: ShapeInput): boolean { return input.tag === 'g'; }
  restore(input: ShapeInput): Group {
    if (input.text.trim()) throw new Error('non-whitespace text in container');
    const attributes = { ...input.attributes }; delete attributes.id; delete attributes.transform;
    const group = new Group(input.id, attributes); input.children.forEach(child => group.insert(child)); return group;
  }
}
