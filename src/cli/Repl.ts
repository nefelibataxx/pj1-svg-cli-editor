import fs from 'node:fs';
import readline from 'node:readline';
import type { Cli } from './Cli.ts';
export class Repl {
  readonly #cli: Cli;
  constructor(cli: Cli) { this.#cli = cli; }
  async start(args: string[]): Promise<void> {
    if (args.length) {
      if (args.length !== 2 || args[0] !== '--script') { console.error('error: usage: npm run cli -- [--script file]'); process.exitCode = 1; return; }
      let content: string;
      try { content = fs.readFileSync(args[1], 'utf8'); }
      catch { console.error(`error: cannot read file: ${args[1]}`); process.exitCode = 1; return; }
      for (const line of content.split(/\r?\n/)) { if (line.trim()) console.log(`svg> ${line}`); this.output(this.#cli.run(line)); }
      return;
    }
    const terminal = Boolean(process.stdin.isTTY);
    if (terminal) console.log("svg-editor 1.0 — type 'help' for commands");
    const input = readline.createInterface({ input: process.stdin, output: process.stdout, terminal });
    if (terminal) { input.setPrompt('svg> '); input.prompt(); }
    for await (const line of input) { this.output(this.#cli.run(line)); if (terminal) input.prompt(); }
  }
  private output(lines: string[]): void {
    for (const line of lines) {
      if (line.startsWith('error:')) { console.error(line); process.exitCode = 1; }
      else console.log(line);
    }
  }
}
