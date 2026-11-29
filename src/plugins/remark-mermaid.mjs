import { visit } from 'unist-util-visit';

function escapeHtml(str) {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

/**
 * Converts fenced ```mermaid code blocks into theme-aware containers
 * before Expressive Code processes standard code blocks.
 */
export function remarkMermaid() {
	return (tree) => {
		visit(tree, 'code', (node, index, parent) => {
			if (!parent || index === undefined || node.lang !== 'mermaid') return;

			const source = escapeHtml(node.value.trim());
			parent.children[index] = {
				type: 'html',
				value: `<div class="mermaid-block" data-mermaid-source="${source}"><pre class="mermaid">${source}</pre></div>`,
			};
		});
	};
}
