import { expect, test } from '@playwright/test';

test.describe('blog smoke tests', () => {
	test('home page renders without console errors and toggles theme + hero banner', async ({
		page,
	}) => {
		const errors: string[] = [];
		page.on('pageerror', (err) => errors.push(err.message));

		await page.goto('/');
		await expect(page.locator('main h1')).toBeVisible();

		const html = page.locator('html');
		const lightBanner = page.locator('.hero-banner-light');
		const darkBanner = page.locator('.hero-banner-dark');

		// Explicitly toggle theme and verify hero banner visibility swaps
		const initialTheme = (await html.getAttribute('data-theme')) ?? 'light';
		if (initialTheme === 'dark') {
			await expect(darkBanner).toBeVisible();
			await expect(lightBanner).toBeHidden();
		} else {
			await expect(lightBanner).toBeVisible();
			await expect(darkBanner).toBeHidden();
		}

		await page.click('#theme-toggle');
		const nextTheme = initialTheme === 'dark' ? 'light' : 'dark';
		await expect(html).toHaveAttribute('data-theme', nextTheme);

		if (nextTheme === 'dark') {
			await expect(darkBanner).toBeVisible();
			await expect(lightBanner).toBeHidden();
		} else {
			await expect(lightBanner).toBeVisible();
			await expect(darkBanner).toBeHidden();
		}

		expect(errors).toEqual([]);
	});

	test('blog post supports interactive Tabs and Image Lightbox', async ({ page }) => {
		const errors: string[] = [];
		page.on('pageerror', (err) => errors.push(err.message));

		await page.goto('/blog/welcome-to-the-blog/');

		// Verify Tabs switching
		const tabButtons = page.locator('.learn-tab-btn');
		await expect(tabButtons.first()).toHaveAttribute('aria-selected', 'true');
		await tabButtons.nth(1).click();
		await expect(tabButtons.nth(1)).toHaveAttribute('aria-selected', 'true');

		// Verify Image Lightbox opens on article image click and closes via close button
		const articleImg = page.locator('article.prose img:not(.author-bio-avatar)').first();
		await articleImg.click();
		const dialog = page.locator('#image-lightbox');
		await expect(dialog).toBeVisible();
		await dialog.locator('.lightbox-close').click();
		await expect(dialog).toBeHidden();

		// Verify Mermaid diagram click opens Lightbox with expanded SVG
		const mermaidSvg = page.locator('.mermaid-block svg').first();
		await expect(mermaidSvg).toBeVisible();
		await page.locator('.mermaid-block').first().click();
		await expect(dialog).toBeVisible();
		await expect(dialog.locator('#lightbox-svg svg')).toBeVisible();
		await dialog.locator('.lightbox-close').click();
		await expect(dialog).toBeHidden();

		expect(errors).toEqual([]);
	});

	test('Pagefind search returns results on /search', async ({ page }) => {
		await page.goto('/search/');
		const input = page.locator('.pagefind-ui__search-input');
		await expect(input).toBeVisible();
		await input.fill('Azure');
		await expect(page.locator('.pagefind-ui__result').first()).toBeVisible();
	});
});
