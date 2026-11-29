import { describe, expect, it } from 'vitest';
import { remarkMermaid } from '../../src/plugins/remark-mermaid.mjs';

interface MdastNode {
	type: string;
	lang?: string;
	value?: string;
	children?: MdastNode[];
}

describe('remarkMermaid', () => {
	it('transforms fenced mermaid blocks into escaped HTML containers', () => {
		const tree: MdastNode = {
			type: 'root',
			children: [
				{
					type: 'code',
					lang: 'mermaid',
					value: 'flowchart LR\n  A["App & API"] --> B<Service>',
				},
			],
		};

		remarkMermaid()(tree);
		const htmlNode = tree.children![0];
		expect(htmlNode.type).toBe('html');
		expect(htmlNode.value).toContain('class="mermaid-block"');
		expect(htmlNode.value).toContain(
			'data-mermaid-source="flowchart LR\n  A[&quot;App &amp; API&quot;] --&gt; B&lt;Service&gt;"',
		);
		expect(htmlNode.value).toContain('<pre class="mermaid">');
	});

	it('leaves non-mermaid code blocks untouched', () => {
		const tree: MdastNode = {
			type: 'root',
			children: [
				{
					type: 'code',
					lang: 'typescript',
					value: 'const x = 1;',
				},
			],
		};

		remarkMermaid()(tree);
		expect(tree.children![0].type).toBe('code');
		expect(tree.children![0].lang).toBe('typescript');
	});
});
