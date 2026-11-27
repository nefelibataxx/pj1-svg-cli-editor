import { ShapeFactory } from './factory/ShapeFactory.ts';
import { SvgCodec } from './infrastructure/SvgCodec.ts';
import { FileDocumentStore } from './infrastructure/FileDocumentStore.ts';
import { Session } from './application/Session.ts';
import { CommandRouter } from './cli/CommandRouter.ts';
import { Cli } from './cli/Cli.ts';
import { Repl } from './cli/Repl.ts';
const factory = new ShapeFactory();
await new Repl(new Cli(new Session(new FileDocumentStore(new SvgCodec(factory))), new CommandRouter(factory))).start(process.argv.slice(2));
