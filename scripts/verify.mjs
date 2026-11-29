#!/usr/bin/env node

import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import process from 'node:process';

const args = new Set(process.argv.slice(2));
const skipE2E = args.has('--skip-e2e');

const MIME_TYPES = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript; charset=utf-8',
	'.mjs': 'text/javascript; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.xml': 'application/xml; charset=utf-8',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.webp': 'image/webp',
	'.avif': 'image/avif',
	'.ico': 'image/x-icon',
	'.woff': 'font/woff',
	'.woff2': 'font/woff2',
	'.txt': 'text/plain; charset=utf-8',
	'.pf_meta': 'application/octet-stream',
	'.pf_fragment': 'application/octet-stream',
	'.pf_index': 'application/octet-stream',
	'.pagefind': 'application/octet-stream',
	'.wasm': 'application/wasm',
};

function startDistServer(distDir, port) {
	const server = http.createServer((req, res) => {
		const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
		let filePath = path.join(distDir, urlPath);

		if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
			filePath = path.join(filePath, 'index.html');
		} else if (!fs.existsSync(filePath) && fs.existsSync(`${filePath}.html`)) {
			filePath = `${filePath}.html`;
		}

		if (!filePath.startsWith(distDir) || !fs.existsSync(filePath)) {
			res.writeHead(404);
			res.end('Not found');
			return;
		}

		const ext = path.extname(filePath).toLowerCase();
		res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
		fs.createReadStream(filePath).pipe(res);
	});

	return new Promise((resolve, reject) => {
		server.once('error', reject);
		server.listen(port, '127.0.0.1', () => resolve(server));
	});
}

function runNpm(cmdArgs, env) {
	const isWin = process.platform === 'win32';
	const command = isWin ? process.env.ComSpec || 'cmd.exe' : 'npm';
	const spawnArgs = isWin ? ['/d', '/s', '/c', `npm ${cmdArgs.join(' ')}`] : cmdArgs;

	return new Promise((resolve) => {
		const child = spawn(command, spawnArgs, {
			stdio: 'inherit',
			env,
		});
		child.on('close', (code) => resolve(code ?? 1));
		child.on('error', () => resolve(1));
	});
}

const steps = [
	{ name: 'Format check (Prettier)', args: ['run', 'format:check'] },
	{ name: 'Type & template check (Astro)', args: ['run', 'check'] },
	{ name: 'Code lint (ESLint)', args: ['run', 'lint'] },
	{ name: 'Markdown lint (markdownlint)', args: ['run', 'lint:md'] },
	{ name: 'Unit tests (Vitest)', args: ['run', 'test'] },
	{ name: 'Production build + Pagefind index', args: ['run', 'build'] },
	...(skipE2E
		? []
		: [{ name: 'E2E smoke tests (Playwright)', args: ['run', 'test:e2e'], e2e: true }]),
];

const results = [];
const totalStart = Date.now();

console.log(`\nRunning deterministic verification suite (${steps.length} steps)...\n`);

for (let i = 0; i < steps.length; i++) {
	const step = steps[i];
	const label = `[${i + 1}/${steps.length}] ${step.name}`;
	console.log(`=== ${label} ===`);

	const start = Date.now();
	let server;
	let status;

	try {
		const env = {
			...process.env,
			ASTRO_TELEMETRY_DISABLED: '1',
		};

		if (step.e2e) {
			server = await startDistServer(path.resolve('dist'), 4322);
			env.PLAYWRIGHT_EXTERNAL_SERVER = '1';
		}

		status = await runNpm(step.args, env);
	} finally {
		if (server) {
			await new Promise((resolve) => server.close(resolve));
		}
		if (step.e2e && fs.existsSync('debug.log')) {
			fs.mkdirSync('test-results', { recursive: true });
			fs.renameSync('debug.log', path.join('test-results', 'chromium-debug.log'));
		}
	}

	const elapsedSec = ((Date.now() - start) / 1000).toFixed(2);

	if (status !== 0) {
		results.push({ name: step.name, status: 'FAIL', elapsedSec });
		console.error(`\nFAILED: ${step.name} (${elapsedSec}s)\n`);
		printSummary(results, totalStart);
		process.exit(status);
	}

	results.push({ name: step.name, status: 'PASS', elapsedSec });
	console.log(`PASSED: ${step.name} (${elapsedSec}s)\n`);
}

printSummary(results, totalStart);

function printSummary(items, startTime) {
	const totalSec = ((Date.now() - startTime) / 1000).toFixed(2);
	console.log('--- Verification Summary ---');
	for (const item of items) {
		console.log(`  [${item.status}] ${item.name} (${item.elapsedSec}s)`);
	}
	console.log(`Total time: ${totalSec}s\n`);
}
