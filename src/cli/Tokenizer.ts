export class Tokenizer {
  tokenize(line: string): string[] {
    if (line.trimStart().startsWith('#')) return [];
    const tokens: string[] = []; let current = ''; let quoted = false; let active = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') { quoted = !quoted; active = true; }
      else if (c === '\\' && quoted && ['"', '\\'].includes(line[i + 1])) { current += line[++i]; active = true; }
      else if (/\s/.test(c) && !quoted) { if (active) { tokens.push(current); current = ''; active = false; } }
      else { current += c; active = true; }
    }
    if (quoted) throw new Error('unterminated double quote');
    if (active) tokens.push(current);
    return tokens;
  }
}
