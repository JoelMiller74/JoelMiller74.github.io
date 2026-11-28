// Global site metadata and topic pillars.

export const SITE_TITLE = 'JoelMiller74';
export const SITE_TAGLINE = 'Microsoft Platforms, Data, AI, DevOps & Architecture';
export const SITE_DESCRIPTION =
	'Technical guidance and practical architecture patterns across Microsoft Platforms — focusing on Data Platforms, AI, DevOps, and Cloud Architecture.';
export const GITHUB_URL = 'https://github.com/JoelMiller74';

export const TOPICS = [
	{
		name: 'Data Platforms',
		slug: 'data-platforms',
		description:
			'Microsoft Fabric, Azure SQL, Cosmos DB, Lakehouse design, data governance, and analytics engineering.',
	},
	{
		name: 'AI',
		slug: 'ai',
		description:
			'Azure AI Foundry, OpenAI patterns, RAG architectures, agentic workflows, and responsible AI engineering.',
	},
	{
		name: 'DevOps',
		slug: 'devops',
		description:
			'GitHub Actions, Azure DevOps, Infrastructure as Code (Bicep & Terraform), CI/CD, and platform engineering.',
	},
	{
		name: 'Architecture',
		slug: 'architecture',
		description:
			'Azure Well-Architected Framework, Landing Zones, security, resiliency, and enterprise cloud design.',
	},
] as const;

export type TopicName = (typeof TOPICS)[number]['name'];
export type TopicSlug = (typeof TOPICS)[number]['slug'];

export function getTopicSlug(name?: string): string | undefined {
	return TOPICS.find((t) => t.name === name)?.slug;
}
