// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
	site: 'https://pheonix2006.github.io',
	output: 'static',
	redirects: {
		'/blog/terminal-world-tb-science': '/blog/terminal-world-task-pipeline/',
		'/blog/terminal-world-repo-research': '/blog/terminal-world-task-pipeline/',
	},
	devToolbar: {
		enabled: false,
	},
	integrations: [mdx(), sitemap()],
	vite: {
		plugins: [tailwindcss()],
	},
});
