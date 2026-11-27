import type { Plugin, PluginContext } from '../../src/api.ts';
import { StatsCommand } from './StatsCommand.ts';
export default class StatsPlugin implements Plugin { activate(ctx: PluginContext): void { ctx.registerCommand(new StatsCommand()); } }
