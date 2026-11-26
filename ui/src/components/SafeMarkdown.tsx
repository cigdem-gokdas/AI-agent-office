import { Fragment, type ReactNode } from 'react';
// Tiny markdown subset rendered as React elements. Text never reaches innerHTML, so
// React's escaping makes HTML in agent replies inert. Links and images are not rendered.
export type Block =
  | { type: 'heading'; level: 1 | 2 | 3; text: string }
  | { type: 'p'; text: string }
  | { type: 'code'; text: string }
  | { type: 'list'; ordered: boolean; items: string[] };
export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  let i = 0, para: string[] = [];
  const flush = () => { if (para.length) blocks.push({ type: 'p', text: para.join('\n') }); para = []; };
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line)) {
      flush(); const code: string[] = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
      i++; blocks.push({ type: 'code', text: code.join('\n') }); continue;
    }
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) { flush(); blocks.push({ type: 'heading', level: heading[1].length as 1 | 2 | 3, text: heading[2] }); i++; continue; }
    const item = /^\s*([-*]|\d+[.)])\s+(.*)$/.exec(line);
    if (item) {
      flush(); const ordered = /\d/.test(item[1]); const items: string[] = [];
      while (i < lines.length) {
        const next = /^\s*([-*]|\d+[.)])\s+(.*)$/.exec(lines[i]);
        if (!next || /\d/.test(next[1]) !== ordered) break;
        items.push(next[2]); i++;
      }
      blocks.push({ type: 'list', ordered, items }); continue;
    }
    if (!line.trim()) { flush(); i++; continue; }
    para.push(line); i++;
  }
  flush();
  return blocks;
}
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []; const pattern = /`([^`]+)`|\*\*([^*]+)\*\*/g; let last = 0, match: RegExpExecArray | null, key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) out.push(text.slice(last, match.index));
    out.push(match[1] !== undefined ? <code key={key++}>{match[1]}</code> : <strong key={key++}>{match[2]}</strong>);
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
export function SafeMarkdown({ text }: { text: string }) {
  return <div className="md">{parseMarkdown(text).map((block, index) => {
    switch (block.type) {
      case 'heading': { const Tag = (`h${block.level + 2}`) as 'h3' | 'h4' | 'h5'; return <Tag key={index}>{inline(block.text)}</Tag>; }
      case 'code': return <pre key={index}><code>{block.text}</code></pre>;
      case 'list': { const Tag = block.ordered ? 'ol' : 'ul'; return <Tag key={index}>{block.items.map((item, n) => <li key={n}>{inline(item)}</li>)}</Tag>; }
      default: return <p key={index}>{block.text.split('\n').map((line, n) => <Fragment key={n}>{n > 0 && <br />}{inline(line)}</Fragment>)}</p>;
    }
  })}</div>;
}
