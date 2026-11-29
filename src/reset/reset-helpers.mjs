/**
 * Pure helper utilities for resetting the blog for a new site owner.
 */

export function escapeSingleQuoted(value) {
	return String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export function normalizeUrl(value) {
	const trimmed = String(value || '').trim();
	if (!trimmed) return '';
	if (/^https?:\/\//i.test(trimmed)) return trimmed;
	return `https://${trimmed}`;
}

export function buildResetConfig(input) {
	const siteTitle = (input.siteTitle || 'My Technical Blog').trim();
	const githubUsername = (input.githubUsername || 'your-username').trim();
	const repoName = (input.repoName || `${githubUsername}.github.io`).trim();
	const siteTagline = (input.siteTagline || 'Technical Blog & Engineering Notes').trim();
	const siteDescription = (
		input.siteDescription ||
		'Practical engineering guidance, architecture patterns, and lessons learned.'
	).trim();
	const linkedinUrl = normalizeUrl(input.linkedinUrl);
	const authorBio = (
		input.authorBio ||
		`Welcome! I'm ${siteTitle}. This blog shares practical engineering guidance, reference architectures, and lessons learned.`
	).trim();

	const lowerUser = githubUsername.toLowerCase();
	const isRootUserSite = repoName.toLowerCase() === `${lowerUser}.github.io`;
	const siteUrl = isRootUserSite
		? `https://${lowerUser}.github.io`
		: `https://${lowerUser}.github.io/${repoName}`;

	return {
		siteTitle,
		githubUsername,
		repoName,
		siteUrl,
		isRootUserSite,
		githubUrl: `https://github.com/${githubUsername}`,
		githubRepoUrl: `https://github.com/${githubUsername}/${repoName}`,
		giscusRepo: `${githubUsername}/${repoName}`,
		siteTagline,
		siteDescription,
		linkedinUrl,
		authorBio,
		todayIso: input.todayIso || new Date().toISOString().slice(0, 10),
	};
}

export function renderTemplate(template, variables) {
	return template.replace(/\{\{(\w+)\}\}/g, (match, key) =>
		Object.prototype.hasOwnProperty.call(variables, key) ? String(variables[key]) : match,
	);
}

export function generateConstsSource(config) {
	return `// Global site metadata, topic pillars, and helpers.

export const SITE_TITLE = '${escapeSingleQuoted(config.siteTitle)}';
export const SITE_TAGLINE = '${escapeSingleQuoted(config.siteTagline)}';
export const SITE_DESCRIPTION =
\t'${escapeSingleQuoted(config.siteDescription)}';
export const GITHUB_URL = '${escapeSingleQuoted(config.githubUrl)}';
export const GITHUB_REPO_URL = '${escapeSingleQuoted(config.githubRepoUrl)}';
export const LINKEDIN_URL = '${escapeSingleQuoted(config.linkedinUrl)}';

// GitHub Discussions comments via https://giscus.app
// Enable Discussions on your repo, then fill in repoId and categoryId.
export const GISCUS = {
\trepo: '${escapeSingleQuoted(config.giscusRepo)}',
\trepoId: '',
\tcategory: 'Announcements',
\tcategoryId: '',
} as const;

export const TOPICS = [
\t{
\t\tname: 'Data Platforms',
\t\tslug: 'data-platforms',
\t\ttone: 'data',
\t\tdescription:
\t\t\t'Data platforms, databases, lakehouse design, data governance, and analytics engineering.',
\t},
\t{
\t\tname: 'AI',
\t\tslug: 'ai',
\t\ttone: 'ai',
\t\tdescription:
\t\t\t'AI engineering, RAG architectures, agentic workflows, and responsible AI patterns.',
\t},
\t{
\t\tname: 'DevOps',
\t\tslug: 'devops',
\t\ttone: 'devops',
\t\tdescription:
\t\t\t'GitHub Actions, Infrastructure as Code, CI/CD pipelines, and platform engineering.',
\t},
\t{
\t\tname: 'Architecture',
\t\tslug: 'architecture',
\t\ttone: 'arch',
\t\tdescription:
\t\t\t'Cloud architecture frameworks, landing zones, security, resiliency, and system design.',
\t},
] as const;

export type TopicName = (typeof TOPICS)[number]['name'];
export type TopicSlug = (typeof TOPICS)[number]['slug'];
export type TopicTone = (typeof TOPICS)[number]['tone'];

export function getTopicByName(name?: string) {
\treturn TOPICS.find((t) => t.name === name);
}

export function getTopicSlug(name?: string): string | undefined {
\treturn getTopicByName(name)?.slug;
}

export function estimateReadingTime(body?: string): string {
\tif (!body) return '1 min read';
\tconst words = body
\t\t.replace(/\`\`\`[\\s\\S]*?\`\`\`/g, ' ')
\t\t.replace(/[#*_\`>\\-\\[\\]()]/g, ' ')
\t\t.trim()
\t\t.split(/\\s+/)
\t\t.filter(Boolean).length;
\tconst minutes = Math.max(1, Math.round(words / 220));
\treturn \`\${minutes} min read\`;
}
`;
}

export function updateAstroConfigSite(source, siteUrl) {
	return source.replace(/site:\s*'[^']*'/, `site: '${escapeSingleQuoted(siteUrl)}'`);
}

export function generateRobotsTxt(siteUrl) {
	const normalized = siteUrl.replace(/\/$/, '');
	return `User-agent: *
Allow: /

Sitemap: ${normalized}/sitemap-index.xml
`;
}
