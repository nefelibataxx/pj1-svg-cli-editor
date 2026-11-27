// Minimal typed binding for the vendored SAX API used by this project.
declare namespace sax {
  interface QualifiedAttribute { name: string; value: string; uri: string }
  interface QualifiedTag { name: string; local: string; uri: string; attributes: Record<string, QualifiedAttribute> }
  interface Parser {
    readonly position: number;
    readonly startTagPosition: number;
    onopentag: (node: QualifiedTag) => void;
    onclosetag: (name: string) => void;
    ontext: (text: string) => void;
    oncdata: (text: string) => void;
    onprocessinginstruction: (instruction: { name: string; body: string }) => void;
    write(source: string): Parser;
    close(): Parser;
  }
  function parser(strict: boolean, options: { xmlns: boolean; trim: boolean; normalize: boolean; strictEntities: boolean }): Parser;
}
export = sax;
