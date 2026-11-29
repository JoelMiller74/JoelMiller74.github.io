import { visit } from 'unist-util-visit';

const CALLOUT_TYPES = {
	note: { tone: 'info', label: 'Note' },
	info: { tone: 'info', label: 'Info' },
	tip: { tone: 'tip', label: 'Tip' },
	important: { tone: 'important', label: 'Important' },
	warning: { tone: 'warning', label: 'Warning' },
	caution: { tone: 'danger', label: 'Caution' },
	danger: { tone: 'danger', label: 'Danger' },
};

const ICONS = {
	info: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`,
	tip: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>`,
	important: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg>`,
	warning: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
	danger: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
};

function escapeHtml(str) {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;');
}

const CALLOUT_REGEX =
	/^\[!(NOTE|INFO|TIP|IMPORTANT|WARNING|CAUTION|DANGER)\](?:[ \t]+([^\r\n]+))?(?:\r?\n|$)/i;

/**
 * Transforms GitHub-style Markdown alert blockquotes:
 *   > [!WARNING] Optional Custom Title
 *   > Callout body text...
 */
export function remarkCallouts() {
	return (tree) => {
		visit(tree, 'blockquote', (node) => {
			const firstChild = node.children?.[0];
			if (!firstChild || firstChild.type !== 'paragraph') return;

			const firstInline = firstChild.children?.[0];
			if (!firstInline || firstInline.type !== 'text') return;

			const match = firstInline.value.match(CALLOUT_REGEX);
			if (!match) return;

			const rawType = match[1].toLowerCase();
			const customTitle = match[2]?.trim();
			const config = CALLOUT_TYPES[rawType];
			if (!config) return;

			const title = customTitle || config.label;
			const remainingText = firstInline.value.slice(match[0].length);

			if (remainingText.length > 0) {
				firstInline.value = remainingText;
			} else {
				firstChild.children.shift();
				// Drop leading soft break if present
				if (firstChild.children[0]?.type === 'break') {
					firstChild.children.shift();
				}
				if (firstChild.children.length === 0) {
					node.children.shift();
				}
			}

			node.data = {
				...node.data,
				hName: 'aside',
				hProperties: {
					className: ['callout', `callout-${config.tone}`],
					role: 'note',
				},
			};

			node.children.unshift({
				type: 'html',
				value: `<div class="callout-title"><span class="callout-icon">${ICONS[config.tone]}</span><strong>${escapeHtml(title)}</strong></div>`,
			});
		});
	};
}
