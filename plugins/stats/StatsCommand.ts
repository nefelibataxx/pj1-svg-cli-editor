import { Command, type Session } from '../../src/api.ts';
export class StatsCommand extends Command {
  readonly name = 'stats'; readonly help = 'stats — count leaves by first appearance, and containers';
  override create(args: string[]): StatsCommand { return new StatsCommand(args); }
  override execute(session: Session): string[] {
    this.args.count(0); const counts = new Map<string, number>(); let containers = 0, total = 0;
    for (const shape of session.document().all()) {
      if (shape.isContainer) containers++; else { total++; counts.set(shape.kind, (counts.get(shape.kind) ?? 0) + 1); }
    }
    const types = [...counts].map(([type, n]) => `${type}: ${n}`).join('  ');
    return [`${types ? types + '  ' : ''}(total ${total}, containers ${containers})`];
  }
}
