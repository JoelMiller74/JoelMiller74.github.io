import { describe, expect, it } from 'vitest';
import { remarkCallouts } from '../../src/plugins/remark-callouts.mjs';

interface MdastNode {
	type: string;
	value?: string;
	children?: MdastNode[];
	data?: {
		hName?: string;
		hProperties?: {
			className?: string[];
			role?: string;
		};
	};
}

function runPlugin(tree: MdastNode) {
	remarkCallouts()(tree);
	return tree;
}

describe('remarkCallouts', () => {
	it('transforms a standard GitHub alert blockquote into a callout aside', () => {
		const tree: MdastNode = {
			type: 'root',
			children: [
				{
					type: 'blockquote',
					children: [
						{
							type: 'paragraph',
							children: [{ type: 'text', value: '[!WARNING]\nWatch out for cold starts.' }],
						},
					],
				},
			],
		};

		runPlugin(tree);
		const aside = tree.children![0];
		expect(aside.data?.hName).toBe('aside');
		expect(aside.data?.hProperties?.className).toEqual(['callout', 'callout-warning']);
		expect(aside.data?.hProperties?.role).toBe('note');
		expect(aside.children![0].type).toBe('html');
		expect(aside.children![0].value).toContain('<strong>Warning</strong>');
		expect(aside.children![1].children![0].value).toBe('Watch out for cold starts.');
	});

	it('supports custom titles and escapes HTML in them', () => {
		const tree: MdastNode = {
			type: 'root',
			children: [
				{
					type: 'blockquote',
					children: [
						{
							type: 'paragraph',
							children: [{ type: 'text', value: '[!TIP] Use <Image> & WebP\nFaster loads.' }],
						},
					],
				},
			],
		};

		runPlugin(tree);
		const aside = tree.children![0];
		expect(aside.data?.hProperties?.className).toEqual(['callout', 'callout-tip']);
		expect(aside.children![0].value).toContain('<strong>Use &lt;Image&gt; &amp; WebP</strong>');
	});

	it('leaves regular blockquotes untouched', () => {
		const tree: MdastNode = {
			type: 'root',
			children: [
				{
					type: 'blockquote',
					children: [
						{
							type: 'paragraph',
							children: [{ type: 'text', value: 'Just a normal quote.' }],
						},
					],
				},
			],
		};

		runPlugin(tree);
		const quote = tree.children![0];
		expect(quote.data).toBeUndefined();
		expect(quote.children).toHaveLength(1);
		expect(quote.children![0].children![0].value).toBe('Just a normal quote.');
	});
});
