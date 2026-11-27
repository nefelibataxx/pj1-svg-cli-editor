"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SvgOutlineParser = void 0;
const sax = require("../vendor/sax/lib/sax.js");
const OutlineNode_js_1 = require("./OutlineNode.js");
class SvgOutlineParser {
    parse(source) {
        try {
            if (/<!DOCTYPE|<!ENTITY/i.test(source))
                return [];
            const parser = sax.parser(true, { xmlns: true, trim: false, normalize: false, strictEntities: true });
            const roots = [], stack = [];
            parser.onopentag = node => {
                const start = source.lastIndexOf('<', parser.startTagPosition - 1);
                const id = node.attributes.id?.value;
                const item = new OutlineNode_js_1.OutlineNode(node.name + (id ? `#${id}` : ''), start, start + 1, start + 1 + node.name.length, parser.position);
                if (stack.length)
                    stack.at(-1).append(item);
                else
                    roots.push(item);
                stack.push(item);
            };
            parser.onclosetag = () => { stack.pop()?.finish(parser.position); };
            parser.write(source).close();
            return stack.length || roots.length !== 1 ? [] : roots;
        }
        catch {
            return [];
        }
    }
}
exports.SvgOutlineParser = SvgOutlineParser;
