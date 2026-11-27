"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.SvgDocumentSymbolProvider = void 0;
const vscode = __importStar(require("vscode"));
const SvgOutlineParser_js_1 = require("./SvgOutlineParser.js");
class SvgDocumentSymbolProvider {
    #parser = new SvgOutlineParser_js_1.SvgOutlineParser();
    provideDocumentSymbols(document, token) {
        if (token.isCancellationRequested)
            return [];
        const convert = (node) => {
            const symbol = new vscode.DocumentSymbol(node.name, '', vscode.SymbolKind.Object, new vscode.Range(document.positionAt(node.start), document.positionAt(node.end)), new vscode.Range(document.positionAt(node.selectionStart), document.positionAt(node.selectionEnd)));
            symbol.children = node.children.map(convert);
            return symbol;
        };
        return this.#parser.parse(document.getText()).map(convert);
    }
}
exports.SvgDocumentSymbolProvider = SvgDocumentSymbolProvider;
