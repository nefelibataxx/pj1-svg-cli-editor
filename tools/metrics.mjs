import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import ts from 'typescript';
const base = process.argv[2] ?? 'final', target = process.argv[3] ?? 'HEAD';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 20e6 });
const responsibilities = { domain: '封装图形与文档不变量', application: '执行用例、事务与历史', extensions: '公开扩展契约及注册调用', factory: '按注册能力创建与读回图形', presentation: '生成结构树和明细', infrastructure: 'XML及文件系统适配', cli: '输入分词、命令路由与终端', host: '默认装配与插件加载校验', commands: 'Phase 1具体命令' };
function measure(ref) {
  const names = git('ls-tree', '-r', '--name-only', ref).trim().split('\n'); const files = [];
  for (const file of names) {
    if (!/^(src|plugins|vscode-extension\/src)\/.+\.ts$/.test(file) || file.endsWith('.d.ts')) continue;
    const source = git('show', `${ref}:${file}`), ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
    let complexity = 0, functions = 0; const classes = [];
    const decisions = node => {
      let n = 0;
      const visit = child => { if (ts.isFunctionLike(child) && child !== node) return; if (ts.isIfStatement(child) || ts.isConditionalExpression(child) || ts.isForStatement(child) || ts.isForInStatement(child) || ts.isForOfStatement(child) || ts.isWhileStatement(child) || ts.isDoStatement(child) || ts.isCaseClause(child) || ts.isCatchClause(child) || (ts.isBinaryExpression(child) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(child.operatorToken.kind))) n++; ts.forEachChild(child, visit); };
      ts.forEachChild(node, visit); return n;
    };
    const visit = node => { if (ts.isClassDeclaration(node)) classes.push(node.name?.text ?? '(anonymous)'); if (ts.isFunctionLike(node) && node.body) { functions++; complexity += 1 + decisions(node.body); } ts.forEachChild(node, visit); }; visit(ast);
    const category = file.startsWith('vscode-extension/') ? 'vscode' : file.startsWith('plugins/') ? 'plugins' : file === 'src/main.ts' || file.startsWith('src/host/') ? 'assembly' : 'kernel';
    const module = file.split('/')[1];
    files.push({ file, category, lines: source.replace(/\n$/, '').split('\n').length, functions, cyclomatic: complexity, responsibility: `${responsibilities[module] ?? (category === 'plugins' ? '提供注册的扩展能力' : category === 'vscode' ? 'SVG编辑器界面适配' : '组合或公开API')} (${classes.join(', ') || 'module'})` });
  }
  const categories = Object.fromEntries(['kernel','assembly','plugins','vscode'].map(c => [c, { files: 0, lines: 0, functions: 0, cyclomatic: 0 }]));
  for (const f of files) { const c = categories[f.category]; c.files++; c.lines += f.lines; c.functions += f.functions; c.cyclomatic += f.cyclomatic; }
  return { ref, commit: git('rev-parse', ref).trim(), categories, files };
}
const before = measure(base), after = measure(target);
const report = { method: 'TypeScript AST; sum per function of 1 + if/conditional/loops/case/catch/&&/||/??; nested functions counted separately; excludes tests, declarations, vendor, tools and build outputs. VSCode separated.', before, after };
fs.mkdirSync('docs/metrics', { recursive: true });
fs.writeFileSync('docs/metrics/report.json', JSON.stringify(report, null, 2) + '\n');
const rows = Object.keys(after.categories).map(key => { const a = before.categories[key], b = after.categories[key]; return `| ${key} | ${a.files} → ${b.files} | ${a.lines} → ${b.lines} | ${a.cyclomatic} → ${b.cyclomatic} | ${b.cyclomatic - a.cyclomatic} |`; });
fs.writeFileSync('docs/metrics/README.md', `# 从 Git 历史生成的指标\n\n生成命令：\`node tools/metrics.mjs ${base} ${target}\`。源码提交：${after.commit}；基线：${before.commit}。\n\n| 分类 | 文件数 | 行数 | 圈复杂度总和 | 复杂度增量 |\n|---|---:|---:|---:|---:|\n${rows.join('\n')}\n\n复杂度为逐函数 AST 计算的 McCabe 近似，条件规则见 report.json；不是第三方分析器的等价结果。依赖、声明、测试、构建产物排除；VSCode 独立列出，不加入 CLI 增量。\n\n| 文件 | 分类 | 职责 | 行数 | 圈复杂度 |\n|---|---|---|---:|---:|\n${after.files.map(f => `| ${f.file} | ${f.category} | ${f.responsibility} | ${f.lines} | ${f.cyclomatic} |`).join('\n')}\n`);
console.log('Generated docs/metrics from git history:', after.commit);
