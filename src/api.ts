// Stable plugin boundary: plugins may import this file and their own package only.
export { Shape } from './domain/Shape.ts';
export { GeometryShape } from './domain/GeometryShape.ts';
export { Group } from './domain/Group.ts';
export { SvgDocument } from './domain/SvgDocument.ts';
export { Command } from './application/Command.ts';
export { EditCommand } from './application/EditCommand.ts';
export { Arguments } from './application/Arguments.ts';
export type { Session } from './application/Session.ts';
export type { ShapeProvider, ShapeInput } from './extensions/ShapeProvider.ts';
export type { AttributeHandler } from './extensions/AttributeHandler.ts';
export type { TreeDecorator, TreeContext } from './extensions/TreeDecorator.ts';
export type { Plugin, PluginContext, PluginManifest } from './extensions/PluginContext.ts';
export type { BuiltinServices, ShapeCreation } from './extensions/BuiltinServices.ts';
export type { DirectoryAccess, DirectoryEntry } from './extensions/DirectoryAccess.ts';
