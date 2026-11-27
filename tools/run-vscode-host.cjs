const path = require('node:path');
const { runTests } = require('@vscode/test-electron');
runTests({
  extensionDevelopmentPath: path.resolve('vscode-extension'),
  extensionTestsPath: path.resolve('vscode-extension/test/host.cjs'),
  launchArgs: [path.resolve('vscode-extension/examples'), '--disable-workspace-trust', '--skip-welcome', '--skip-release-notes', '--disable-updates'],
}).catch(error => { console.error(error); process.exitCode = 1; });
