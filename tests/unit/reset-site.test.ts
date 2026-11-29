import { describe, expect, it } from 'vitest';
import {
	buildResetConfig,
	generateConstsSource,
	generateRobotsTxt,
	normalizeUrl,
	renderTemplate,
	updateAstroConfigSite,
} from '../../src/reset/reset-helpers.mjs';

describe('reset-helpers', () => {
	it('builds canonical user-site and project-site URLs', () => {
		const userSite = buildResetConfig({
			siteTitle: 'Jane Doe',
			githubUsername: 'JaneDoe',
			repoName: 'JaneDoe.github.io',
			linkedinUrl: 'www.linkedin.com/in/janedoe',
			todayIso: '2026-12-01',
		});
		expect(userSite.siteUrl).toBe('https://janedoe.github.io');
		expect(userSite.githubUrl).toBe('https://github.com/JaneDoe');
		expect(userSite.githubRepoUrl).toBe('https://github.com/JaneDoe/JaneDoe.github.io');
		expect(userSite.linkedinUrl).toBe('https://www.linkedin.com/in/janedoe');

		const projectSite = buildResetConfig({
			siteTitle: 'Jane Doe',
			githubUsername: 'JaneDoe',
			repoName: 'tech-blog',
		});
		expect(projectSite.siteUrl).toBe('https://janedoe.github.io/tech-blog');
	});

	it('normalizes URLs and handles empty values', () => {
		expect(normalizeUrl('')).toBe('');
		expect(normalizeUrl('linkedin.com/in/test')).toBe('https://linkedin.com/in/test');
		expect(normalizeUrl('https://example.com')).toBe('https://example.com');
	});

	it('renders templates and escapes single quotes in generated consts.ts', () => {
		const config = buildResetConfig({
			siteTitle: "O'Connor Cloud",
			githubUsername: 'oconnor',
			todayIso: '2026-12-01',
		});
		const constsSrc = generateConstsSource(config);
		expect(constsSrc).toContain("export const SITE_TITLE = 'O\\'Connor Cloud';");
		expect(constsSrc).toContain("repo: 'oconnor/oconnor.github.io'");
		expect(constsSrc).toContain("repoId: ''");

		expect(renderTemplate('Hello {{NAME}} ({{UNKNOWN}})', { NAME: 'World' })).toBe(
			'Hello World ({{UNKNOWN}})',
		);
	});

	it('updates astro.config.mjs site URL and generates robots.txt', () => {
		const updated = updateAstroConfigSite(
			"export default defineConfig({\n\tsite: 'https://old.github.io',\n});",
			'https://newuser.github.io',
		);
		expect(updated).toContain("site: 'https://newuser.github.io'");

		const robots = generateRobotsTxt('https://newuser.github.io/');
		expect(robots).toContain('Sitemap: https://newuser.github.io/sitemap-index.xml');
	});
});
