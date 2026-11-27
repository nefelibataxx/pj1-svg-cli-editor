import { createRuntime } from '../src/host/createRuntime.ts';
import { SvgCodec as Codec } from '../src/infrastructure/SvgCodec.ts';
import { FileDocumentStore as Store } from '../src/infrastructure/FileDocumentStore.ts';
import { Session as BaseSession } from '../src/application/Session.ts';
import type { DocumentStore } from '../src/application/DocumentStore.ts';
const baseline = await createRuntime('none');
export class TestCodec extends Codec { constructor() { super(baseline.factory); } }
export class TestStore extends Store { constructor() { super(new TestCodec()); } }
export class TestSession extends BaseSession { constructor(store: DocumentStore) { super(store, baseline.registry); } }
