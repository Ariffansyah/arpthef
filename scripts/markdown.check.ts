// node --experimental-strip-types scripts/markdown.check.ts
import assert from 'node:assert/strict';
import { renderMarkdown } from '../src/lib/markdown.ts';

const html = renderMarkdown(`## Stack
- **Svelte**

line one
line two

<script>alert(1)</script>
<img src=x onerror=alert(1)>

[ok](https://example.com) [bad](javascript:alert(1)) [BAD]( JavaScript:alert(1))`);

assert.match(html, /<h2>Stack<\/h2>/);
assert.match(html, /<li><strong>Svelte<\/strong>/);
assert.match(html, /line one<br>line two/, 'single newline should become <br>');
assert.doesNotMatch(html, /<script|<img/i, 'raw HTML must be escaped');
assert.match(html, /<a href="https:\/\/example.com">ok<\/a>/);
assert.doesNotMatch(html, /href="\s*javascript/i, 'javascript: links must be dropped');
// Browsers decode entities in an href, so these all run as javascript: when clicked.
for (const href of [
	'java&#115;cript:alert(1)',
	'&#106;avascript:alert(1)',
	'javascript&colon;alert(1)',
	'java&Tab;script:alert(1)',
	'data:text/html,x',
	'vbscript:x'
]) {
	assert.doesNotMatch(renderMarkdown(`[x](${href})`), /<a /, `${href} must be dropped`);
	assert.doesNotMatch(renderMarkdown(`[x][r]\n\n[r]: ${href}`), /<a /, `${href} by reference`);
}
for (const href of [
	'http://a.b',
	'https://a.b/c?d=1&e=2',
	'mailto:a@b.c',
	'/about',
	'#top',
	'./x'
]) {
	assert.match(renderMarkdown(`[x](${href})`), /<a href=/, `${href} must stay a link`);
}
assert.match(renderMarkdown('see https://a.b and me@a.b'), /https:\/\/a\.b".*mailto:me@a\.b/);
for (const tag of ['pre', 'code', 'kbd', 'script']) {
	assert.doesNotMatch(
		renderMarkdown(`a <${tag}><img/src=x onerror=alert(1)>\n\nb <img/src=x onerror=alert(1)>`),
		/<img/,
		`text after <${tag}> must be escaped`
	);
}

console.log('markdown ok');
