import type { Plugin,PluginContext } from '../../src/api.ts';
import { ModifiedStar } from './ModifiedStar.ts';
export default class TreeStarPlugin implements Plugin { activate(ctx: PluginContext): void { ctx.registerDecorator(new ModifiedStar()); } }
