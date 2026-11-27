import type { Plugin, PluginContext } from '../../src/api.ts';
import { BoxProvider } from './BoxProvider.ts';
import { BoxAttributeHandler } from './BoxAttributeHandler.ts';
import { BoxTypeDecorator } from './BoxTypeDecorator.ts';
export default class ShapeBoxPlugin implements Plugin {
  activate(ctx: PluginContext, options: Readonly<Record<string,unknown>>={}): void {
    if(options.fill!==undefined&&typeof options.fill!=='string') throw new Error('box fill option must be a string');
    ctx.registerShape(new BoxProvider(options.fill)); ctx.registerAttribute(new BoxAttributeHandler()); ctx.registerDecorator(new BoxTypeDecorator());
  }
}
