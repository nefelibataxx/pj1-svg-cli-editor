import type { Session } from '../application/Session.ts';
import { CommandRouter } from './CommandRouter.ts';
import { Tokenizer } from './Tokenizer.ts';
export class Cli {
  readonly #session: Session;
  readonly #router: CommandRouter;
  readonly #tokenizer = new Tokenizer();
  constructor(session: Session, router = new CommandRouter(session.registry)) { this.#session = session; this.#router = router; }
  run(line: string): string[] {
    try { const tokens = this.#tokenizer.tokenize(line); return tokens.length ? this.#router.parse(tokens).execute(this.#session) : []; }
    catch (error) { return [`error: ${String(error instanceof Error ? error.message : error).replace(/[\r\n]+/g, ' ')}`]; }
  }
}
