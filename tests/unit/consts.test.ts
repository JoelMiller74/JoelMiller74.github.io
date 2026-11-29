import { describe, expect, it } from 'vitest';
import { estimateReadingTime, getTopicByName, getTopicSlug, TOPICS } from '../../src/consts';

describe('consts helpers', () => {
	describe('getTopicByName / getTopicSlug', () => {
		it('finds all configured topics by name', () => {
			for (const topic of TOPICS) {
				expect(getTopicByName(topic.name)).toEqual(topic);
				expect(getTopicSlug(topic.name)).toBe(topic.slug);
			}
		});

		it('returns undefined for missing or unknown topic names', () => {
			expect(getTopicByName(undefined)).toBeUndefined();
			expect(getTopicByName('Nonexistent')).toBeUndefined();
			expect(getTopicSlug('Nonexistent')).toBeUndefined();
		});
	});

	describe('estimateReadingTime', () => {
		it('returns 1 min read for empty or very short input', () => {
			expect(estimateReadingTime()).toBe('1 min read');
			expect(estimateReadingTime('')).toBe('1 min read');
			expect(estimateReadingTime('Hello world')).toBe('1 min read');
		});

		it('strips fenced code blocks and markdown punctuation before counting words', () => {
			const prose = Array.from({ length: 440 }, () => 'architecture').join(' ');
			const body = `# Heading\n\n${prose}\n\n\`\`\`ts\n${Array.from({ length: 500 }, () => 'const x = 1;').join('\n')}\n\`\`\``;
			expect(estimateReadingTime(body)).toBe('2 min read');
		});
	});
});
