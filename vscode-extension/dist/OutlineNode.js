"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OutlineNode = void 0;
class OutlineNode {
    name;
    start;
    selectionStart;
    selectionEnd;
    #end;
    #children = [];
    constructor(name, start, selectionStart, selectionEnd, end) {
        this.name = name;
        this.start = start;
        this.selectionStart = selectionStart;
        this.selectionEnd = selectionEnd;
        this.#end = end;
    }
    get end() { return this.#end; }
    get children() { return [...this.#children]; }
    finish(offset) { this.#end = offset; }
    append(child) { this.#children.push(child); }
}
exports.OutlineNode = OutlineNode;
