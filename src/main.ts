import { createRuntime } from './host/createRuntime.ts';
import { Repl } from './cli/Repl.ts';
const args = process.argv.slice(2); let mode: 'code' | 'none' | 'config' = 'code'; let config: string | undefined;
const configIndex = args.indexOf('--config');
if (configIndex >= 0) { mode = 'config'; config = args[configIndex + 1]; args.splice(configIndex, config === undefined ? 1 : 2); }
const noneIndex = args.indexOf('--no-plugins'); if (noneIndex >= 0) { mode = 'none'; args.splice(noneIndex, 1); }
const runtime = await createRuntime(mode, config);
for (const error of runtime.errors) console.error(error);
await new Repl(runtime.cli).start(args);
