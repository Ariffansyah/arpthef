import { Marked } from 'marked';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// breaks: a single newline is a line break, like the old plain-text details.
// Raw HTML and links like javascript: are neutralised, so even a stolen admin
// session can't put scripts on public pages.
const md = new Marked({
	breaks: true,
	renderer: {
		html: ({ text }) => escape(text),
		text(token) {
			// marked leaves text unescaped after an unclosed <pre>, <code>, <kbd> or <script>.
			if ('escaped' in token) token.escaped = false;
			return false;
		},
		link({ href, tokens }) {
			// Allowed starts only: a blocked scheme could hide behind entities, which browsers decode.
			return /^(https?:|mailto:|[/#?.])/i.test(href) ? false : this.parser.parseInline(tokens);
		}
	}
});

export const renderMarkdown = (src: string) => md.parse(src, { async: false });
