import sax from '../../vendor/sax/lib/sax.js';
import { SvgDocument } from '../domain/SvgDocument.ts';
import type { Shape } from '../domain/Shape.ts';
import { Group } from '../domain/Group.ts';
import { ShapeFactory } from '../factory/ShapeFactory.ts';
import { XmlElement } from './XmlElement.ts';
import { TransformNormalizer } from './TransformNormalizer.ts';

export class SvgCodec {
  readonly #factory: ShapeFactory;
  readonly #transforms = new TransformNormalizer();
  constructor(factory = new ShapeFactory()) { this.#factory = factory; }
  decode(source: string): { document: SvgDocument; warnings: string[] } {
    const root = this.parse(source);
    if (root.name !== 'svg') throw new Error('expected <svg> root');
    const attrs = root.attributes;
    const width = this.dimension(attrs.width ?? '800'), height = this.dimension(attrs.height ?? '600');
    if (attrs.viewBox) {
      const values = attrs.viewBox.trim().split(/[\s,]+/).map(Number);
      if (values.length !== 4 || values.some(n => !Number.isFinite(n)) || values[2] <= 0 || values[3] <= 0) throw new Error('invalid viewBox');
    }
    delete attrs.width; delete attrs.height; delete attrs.xmlns;
    const document = new SvgDocument(width, height, attrs);
    const used = new Set<string>(); const warnings: string[] = [];
    const reserve = (node: XmlElement): void => {
      const id = node.attributes.id;
      if (id !== undefined) { if (used.has(id)) throw new Error(`id already exists: ${id}`); used.add(id); }
      node.children.forEach(reserve);
    };
    root.children.forEach(reserve);
    const build = (node: XmlElement): Shape => {
      const attributes = node.attributes;
      let id = attributes.id;
      if (id === undefined) {
        let serial = 1; while (used.has(`${node.name}${serial}`)) serial++;
        id = `${node.name}${serial}`; used.add(id);
        warnings.push(`warning: assigned id ${id} to unnamed <${node.name}>`);
      }
      const shape = this.#factory.fromSvg(node.name, id, attributes, node.text);
      if (shape instanceof Group) {
        if (node.text.trim()) throw new Error('non-whitespace text in container');
        node.children.forEach(child => shape.insert(build(child)));
      } else if (node.children.length) throw new Error(`nested elements are not supported in <${node.name}>`);
      else if (shape.text === undefined && node.text.trim()) throw new Error(`unexpected text in <${node.name}>`);
      this.#transforms.apply(shape, attributes.transform);
      return shape;
    };
    if (root.text.trim()) throw new Error('unexpected text in <svg>');
    for (const child of root.children) document.add(build(child));
    return { document, warnings };
  }
  private dimension(value: string): number {
    if (!/^\s*(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?(?:px)?\s*$/.test(value)) throw new Error(`unsupported SVG dimension: ${value}`);
    const n = Number(value.trim().replace(/px$/, ''));
    if (!Number.isFinite(n) || n <= 0) throw new Error(`invalid SVG dimension: ${value}`);
    return n;
  }
  private parse(source: string): XmlElement {
    if (/<!DOCTYPE|<!ENTITY/i.test(source)) throw new Error('DOCTYPE and custom entities are not supported');
    const parser = sax.parser(true, { xmlns: true, trim: false, normalize: false, strictEntities: true });
    const stack: XmlElement[] = []; let root: XmlElement | undefined;
    parser.onopentag = node => {
      const qualified = node as sax.QualifiedTag;
      if (qualified.uri && qualified.uri !== 'http://www.w3.org/2000/svg') throw new Error(`unsupported XML namespace: ${qualified.uri}`);
      const attrs: Record<string, string> = {};
      for (const attr of Object.values(qualified.attributes)) {
        if (attr.uri === 'http://www.w3.org/2000/xmlns/') continue;
        attrs[attr.name] = attr.value;
      }
      const element = new XmlElement(qualified.local, attrs);
      if (stack.length) stack.at(-1)!.append(element);
      else { if (root) throw new Error('multiple SVG roots'); root = element; }
      stack.push(element);
    };
    parser.onclosetag = () => { stack.pop(); };
    parser.ontext = value => { if (stack.length) stack.at(-1)!.appendText(value); else if (value.trim()) throw new Error('text outside SVG root'); };
    parser.oncdata = value => { if (!stack.length) throw new Error('CDATA outside SVG root'); stack.at(-1)!.appendText(value); };
    parser.onprocessinginstruction = instruction => { if (instruction.name !== 'xml') throw new Error('unsupported XML processing instruction'); };
    parser.write(source).close();
    if (!root || stack.length) throw new Error('invalid SVG document');
    return root;
  }
  encode(document: SvgDocument): string {
    const attributes = (values: Record<string, string>): string => Object.entries(values).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => ` ${k}="${this.escape(v)}"`).join('');
    const lines = ['<?xml version="1.0" encoding="UTF-8"?>', `<svg${attributes({ ...document.rootAttributes, xmlns: 'http://www.w3.org/2000/svg', width: String(document.width), height: String(document.height), viewBox: document.rootAttributes.viewBox ?? `0 0 ${document.width} ${document.height}` })}>`];
    const visit = (shape: Shape, depth: number): void => {
      const indent = '  '.repeat(depth); const opening = `${indent}<${shape.tag}${attributes({ id: shape.id, ...shape.attributes })}`;
      if (shape.children.length) { lines.push(opening + '>'); shape.children.forEach(child => visit(child, depth + 1)); lines.push(`${indent}</${shape.tag}>`); }
      else if (shape.text !== undefined) lines.push(`${opening}>${this.escape(shape.text)}</${shape.tag}>`);
      else lines.push(opening + '/>');
    };
    document.children.forEach(shape => visit(shape, 1)); lines.push('</svg>'); return lines.join('\n') + '\n';
  }
  private escape(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;').replace(/\r/g, '&#13;').replace(/\n/g, '&#10;').replace(/\t/g, '&#9;');
  }
}
