import ts from 'typescript';
const config = ts.readConfigFile('tsconfig.json', ts.sys.readFile);
if (config.error) { console.error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n')); process.exit(1); }
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, '.');
const program = ts.createProgram(parsed.fileNames, parsed.options);
const diagnostics = [...parsed.errors, ...ts.getPreEmitDiagnostics(program)];
const host = { getCurrentDirectory: ts.sys.getCurrentDirectory, getCanonicalFileName: name => name, getNewLine: () => '\n' };
if (diagnostics.length) { console.error(ts.formatDiagnosticsWithColorAndContext(diagnostics, host)); process.exitCode = 1; }
else console.log(`TypeScript ${ts.version}: strict typecheck passed (0 diagnostics).`);
