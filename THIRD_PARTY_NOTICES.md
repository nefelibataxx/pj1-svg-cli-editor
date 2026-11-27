# Third-party notices

`vendor/sax` includes sax-js **1.6.1**, a streaming XML parser by Isaac Z. Schlueter and contributors, distributed under **BlueOak-1.0.0**. Its original JavaScript, package metadata and license are included. Source: https://github.com/isaacs/sax-js

The adjacent `sax.d.ts` is this project's minimal TypeScript binding for the API it consumes; the upstream JavaScript is unmodified. Vendoring allows the CLI and functional tests to run without a package download. TypeScript and Node.js type declarations are development dependencies only.

`vscode-extension/vendor/sax` is the same unmodified parser with a binding that also describes its source-position fields. `vscode-extension/types/vscode.d.ts` is the Microsoft VSCode API declaration (MIT license, copyright header preserved), copied from the locally installed VSCode-compatible editor SDK. It is only a build-time declaration. Official VSCode is downloaded by `@vscode/test-electron` for integration tests; the binaries are not committed.
