/// <reference types="node" />
import { defineConfig } from 'vitest/config';
import { mdsvex } from 'mdsvex';
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';

// Wrap each prose table in a scroll box, so the table itself can stretch to the
// column width while wide tables still scroll sideways on phones (layout.css).
type HastNode = { type: string; tagName?: string; properties?: Record<string, unknown>; children?: HastNode[] };
const wrapTables = () => (tree: HastNode) => {
	const walk = (node: HastNode) => {
		node.children = node.children?.map((child) => {
			if (child.type === 'element' && child.tagName === 'table') {
				return { type: 'element', tagName: 'div', properties: { className: ['table-scroll'] }, children: [child] };
			}
			walk(child);
			return child;
		});
	};
	walk(tree);
};

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				// .svx chapters are compiled by mdsvex and left to auto-detect
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') || filename.endsWith('.svx') ? undefined : true
			},
			adapter: adapter(),
			// GitHub Pages serves the site from /<repo>; set BASE_PATH=/jazz-harmony-book in CI
			paths: { base: (process.env.BASE_PATH ?? '') as '' | `/${string}` },
			preprocess: [mdsvex({ extensions: ['.svx'], smartypants: false, rehypePlugins: [wrapTables] })],
			extensions: ['.svelte', '.svx']
		})
	],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
