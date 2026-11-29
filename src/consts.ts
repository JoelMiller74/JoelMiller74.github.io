// Global site metadata, topic pillars, and helpers.

export const SITE_TITLE = 'Joel Miller';
export const SITE_TAGLINE = 'Microsoft Platforms, Data, AI, DevOps & Architecture';
export const SITE_DESCRIPTION =
	'Technical guidance and practical architecture patterns across Microsoft Platforms — focusing on Data Platforms, AI, DevOps, and Cloud Architecture.';
export const GITHUB_URL = 'https://github.com/JoelMiller74';
export const GITHUB_REPO_URL = 'https://github.com/JoelMiller74/JoelMiller74.github.io';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/joel-miller-139b052';

// GitHub Discussions comments via https://giscus.app
// Enable Discussions on your repo, then fill in repoId and categoryId.
export const GISCUS = {
	repo: 'JoelMiller74/JoelMiller74.github.io',
	repoId: '',
	category: 'Announcements',
	categoryId: '',
} as const;

export const TOPICS = [
	{
		name: 'Data Platforms',
		slug: 'data-platforms',
		tone: 'data',
		description:
			'Microsoft Fabric, Azure SQL, Cosmos DB, Lakehouse design, data governance, and analytics engineering.',
	},
	{
		name: 'AI',
		slug: 'ai',
		tone: 'ai',
		description:
			'Azure AI Foundry, OpenAI patterns, RAG architectures, agentic workflows, and responsible AI engineering.',
	},
	{
		name: 'DevOps',
		slug: 'devops',
		tone: 'devops',
		description:
			'GitHub Actions, Azure DevOps, Infrastructure as Code (Bicep & Terraform), CI/CD, and platform engineering.',
	},
	{
		name: 'Architecture',
		slug: 'architecture',
		tone: 'arch',
		description:
			'Azure Well-Architected Framework, Landing Zones, security, resiliency, and enterprise cloud design.',
	},
] as const;

export type TopicName = (typeof TOPICS)[number]['name'];
export type TopicSlug = (typeof TOPICS)[number]['slug'];
export type TopicTone = (typeof TOPICS)[number]['tone'];

export function getTopicByName(name?: string) {
	return TOPICS.find((t) => t.name === name);
}

export function getTopicSlug(name?: string): string | undefined {
	return getTopicByName(name)?.slug;
}

export function estimateReadingTime(body?: string): string {
	if (!body) return '1 min read';
	const words = body
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/[#*_`>\-[\]()]/g, ' ')
		.trim()
		.split(/\s+/)
		.filter(Boolean).length;
	const minutes = Math.max(1, Math.round(words / 220));
	return `${minutes} min read`;
}
