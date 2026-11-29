#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import readline from 'node:readline/promises';
import {
	buildResetConfig,
	generateConstsSource,
	generateRobotsTxt,
	renderTemplate,
	updateAstroConfigSite,
} from './reset-helpers.mjs';

const isDryRun = process.argv.includes('--dry-run') || process.env.npm_config_dry_run === 'true';
const rootDir = process.cwd();
const resetDir = path.join(rootDir, 'src', 'reset');
const blogDir = path.join(rootDir, 'src', 'content', 'blog');
const brandDir = path.join(rootDir, 'src', 'assets', 'brand');

const PERSONAL_FILES_TO_REMOVE = [
	path.join('docs', 'brand', 'character-reference-sheet.jpg'),
	path.join('src', 'assets', 'building-this-blog-hero.jpg'),
];

const BRAND_ASSETS_TO_RESET = [
	'avatar-profile.jpg',
	'site-header-banner.jpg',
	'site-header-banner-dark.jpg',
];

async function ask(rl, promptText, defaultValue = '') {
	const suffix = defaultValue ? ` [${defaultValue}]` : '';
	const answer = (await rl.question(`${promptText}${suffix}: `)).trim();
	return answer || defaultValue;
}

function listExistingBlogPosts() {
	if (!fs.existsSync(blogDir)) return [];
	return fs
		.readdirSync(blogDir)
		.filter((name) => /\.(md|mdx)$/i.test(name) && name !== 'template.md');
}

async function main() {
	const rl = readline.createInterface({
		input: process.stdin,
		output: process.stdout,
	});

	try {
		const existingPosts = listExistingBlogPosts();

		console.log('\n================================================================');
		console.log('  SITE RESET UTILITY — PREPARE REPOSITORY FOR A NEW SITE OWNER');
		console.log('================================================================');
		if (isDryRun) {
			console.log('  MODE: DRY RUN (no files will be modified or deleted)');
		}
		console.log('\nWARNING: This script performs destructive actions:');
		console.log(`  1. DELETES ${existingPosts.length} existing blog post(s) in src/content/blog/:`);
		for (const file of existingPosts) {
			console.log(`       - src/content/blog/${file}`);
		}
		console.log('     (src/content/blog/template.md is preserved, and a new starter');
		console.log('      src/content/blog/welcome-to-the-blog.mdx will be created.)');
		console.log(
			'  2. OVERWRITES brand images in src/assets/brand/ and public/images/og-avatar.jpg',
		);
		console.log('     with generic placeholder graphics from src/reset/assets/.');
		console.log('  3. REMOVES previous owner artwork (character-reference-sheet.jpg, etc.).');
		console.log('  4. OVERWRITES src/consts.ts, astro.config.mjs (site URL),');
		console.log('     public/robots.txt, and src/pages/about.astro with your details.\n');

		const confirmWord = (
			await rl.question('Type RESET (all caps) to continue, or press Enter to cancel: ')
		).trim();

		if (confirmWord !== 'RESET') {
			console.log('\nAborted. No files were changed.');
			return;
		}

		console.log('\nEnter details for the new site (press Enter to accept defaults):\n');

		const siteTitle = await ask(rl, 'Site / Author Display Name', 'My Technical Blog');
		const githubUsername = await ask(rl, 'GitHub Username', 'your-username');
		const repoName = await ask(rl, 'GitHub Repository Name', `${githubUsername}.github.io`);
		const siteTagline = await ask(rl, 'Site Tagline', 'Technical Blog & Engineering Notes');
		const siteDescription = await ask(
			rl,
			'Site Description',
			'Practical engineering guidance, architecture patterns, and lessons learned.',
		);
		const linkedinUrl = await ask(rl, 'LinkedIn Profile URL (optional, leave blank to omit)', '');
		const authorBio = await ask(
			rl,
			'Short Author Bio (for About page)',
			`Welcome! I'm ${siteTitle}. This blog shares practical engineering guidance, reference architectures, and lessons learned.`,
		);

		const config = buildResetConfig({
			siteTitle,
			githubUsername,
			repoName,
			siteTagline,
			siteDescription,
			linkedinUrl,
			authorBio,
		});

		console.log('\n--- Summary of Changes ---');
		console.log(`  Site Title:   ${config.siteTitle}`);
		console.log(`  Site URL:     ${config.siteUrl}`);
		console.log(`  GitHub Repo:  ${config.githubRepoUrl}`);
		console.log(`  LinkedIn URL: ${config.linkedinUrl || '(omitted)'}`);
		console.log(`  Posts deleted: ${existingPosts.length}`);
		console.log('  Brand assets: replaced with generic placeholders');

		const proceed = (await rl.question('\nApply these changes now? (y/N): ')).trim().toLowerCase();
		if (proceed !== 'y' && proceed !== 'yes') {
			console.log('\nCancelled. No files were changed.');
			return;
		}

		if (isDryRun) {
			console.log('\n[DRY RUN] Would delete:', existingPosts.join(', ') || '(none)');
			console.log(
				'[DRY RUN] Would overwrite: src/consts.ts, astro.config.mjs, public/robots.txt, src/pages/about.astro',
			);
			console.log('[DRY RUN] Would replace brand assets from src/reset/assets/');
			console.log('[DRY RUN] Would create: src/content/blog/welcome-to-the-blog.mdx');
			console.log('\nDry run complete. No files were changed.');
			return;
		}

		// 1. Clear existing blog posts (preserve template.md)
		for (const file of existingPosts) {
			fs.unlinkSync(path.join(blogDir, file));
		}

		// 2. Write starter Getting Started post
		const starterTemplate = fs.readFileSync(
			path.join(resetDir, 'templates', 'getting-started.mdx.tmpl'),
			'utf8',
		);
		const starterPost = renderTemplate(starterTemplate, {
			SITE_TITLE: config.siteTitle,
			SITE_URL: config.siteUrl,
			TODAY_ISO: config.todayIso,
		});
		fs.writeFileSync(path.join(blogDir, 'welcome-to-the-blog.mdx'), starterPost, 'utf8');

		// 3. Replace brand images with generic placeholders
		fs.mkdirSync(brandDir, { recursive: true });
		for (const asset of BRAND_ASSETS_TO_RESET) {
			fs.copyFileSync(path.join(resetDir, 'assets', asset), path.join(brandDir, asset));
		}
		const publicOgAvatar = path.join(rootDir, 'public', 'images', 'og-avatar.jpg');
		if (fs.existsSync(path.dirname(publicOgAvatar))) {
			fs.copyFileSync(path.join(resetDir, 'assets', 'avatar-profile.jpg'), publicOgAvatar);
		}

		// 4. Remove previous owner personal artwork
		for (const relPath of PERSONAL_FILES_TO_REMOVE) {
			const fullPath = path.join(rootDir, relPath);
			if (fs.existsSync(fullPath)) {
				fs.unlinkSync(fullPath);
			}
		}

		// 5. Update src/consts.ts
		fs.writeFileSync(path.join(rootDir, 'src', 'consts.ts'), generateConstsSource(config), 'utf8');

		// 6. Update astro.config.mjs site URL
		const astroConfigPath = path.join(rootDir, 'astro.config.mjs');
		const astroConfigSrc = fs.readFileSync(astroConfigPath, 'utf8');
		fs.writeFileSync(
			astroConfigPath,
			updateAstroConfigSite(astroConfigSrc, config.siteUrl),
			'utf8',
		);

		// 7. Update public/robots.txt
		fs.writeFileSync(
			path.join(rootDir, 'public', 'robots.txt'),
			generateRobotsTxt(config.siteUrl),
			'utf8',
		);

		// 8. Reset src/pages/about.astro
		const aboutTemplate = fs.readFileSync(
			path.join(resetDir, 'templates', 'about.astro.tmpl'),
			'utf8',
		);
		const aboutPage = renderTemplate(aboutTemplate, {
			AUTHOR_BIO: config.authorBio,
		});
		fs.writeFileSync(path.join(rootDir, 'src', 'pages', 'about.astro'), aboutPage, 'utf8');

		console.log('\nSite reset complete!');
		console.log('\nRecommended next steps:');
		console.log('  1. Format updated files:   npm run format');
		console.log('  2. Verify everything:      npm run verify');
		console.log('  3. Preview locally:        npm run dev');
		console.log('  4. Replace placeholder images in src/assets/brand/ with your own artwork.');
		console.log('  5. Commit and push to main to publish your new site.\n');
	} finally {
		rl.close();
	}
}

main().catch((err) => {
	console.error('\nReset failed:', err);
	process.exit(1);
});
