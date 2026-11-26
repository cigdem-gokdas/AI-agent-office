import {renderToStaticMarkup} from 'react-dom/server';
import {expect,it} from 'vitest';
import {SafeMarkdown,parseMarkdown} from '../src/components/SafeMarkdown';
it('renders headings, lists, code and bold as elements',()=>{
 const html=renderToStaticMarkup(<SafeMarkdown text={'# Başlık\n\n- bir\n- iki\n\n1. a\n2. b\n\n**kalın** ve `kod`\n\n```\nlet x = 1;\n```'}/>);
 expect(html).toContain('<h3>Başlık</h3>');expect(html).toContain('<ul><li>bir</li><li>iki</li></ul>');expect(html).toContain('<ol>');expect(html).toContain('<strong>kalın</strong>');expect(html).toContain('<code>kod</code>');expect(html).toContain('<pre><code>let x = 1;</code></pre>');
});
it('never injects raw HTML from agent text',()=>{
 const html=renderToStaticMarkup(<SafeMarkdown text={'<script>alert(1)</script> **<img src=x onerror=alert(1)>**\n\n[link](javascript:alert(1))\n\n```\n<b>x</b>\n```'}/>);
 expect(html).not.toContain('<script');expect(html).not.toContain('<img');expect(html).not.toContain('<a ');expect(html).not.toContain('<b>');
 expect(html).toContain('&lt;script&gt;');expect(html).toContain('&lt;img');
});
it('parses unterminated fences without throwing',()=>{expect(parseMarkdown('```\nabc')).toEqual([{type:'code',text:'abc'}]);});
