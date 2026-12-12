import type { CollectionEntry } from 'astro:content';
import { projectCategoryLabels, siteConfig, type ProjectCategory } from '../data/site-config';

const hiddenBlogIds = new Set(['first-post', 'second-post', 'third-post', 'markdown-style-guide', 'using-mdx']);
const projectCategories: Readonly<Partial<Record<string, ProjectCategory>>> = siteConfig.projectCategories;

export function isVisibleProject(project: CollectionEntry<'projects'>) {
  return project.id !== 'example-project';
}

export function isVisiblePost(post: CollectionEntry<'blog'>) {
  return !hiddenBlogIds.has(post.id);
}

export function projectCategory(id: string) {
  return projectCategories[id] ?? 'other';
}

export function groupVisibleProjects(projects: CollectionEntry<'projects'>[]) {
  const visible = projects.filter(isVisibleProject).sort((a, b) =>
    (b.data.lastParticipated ?? '').localeCompare(a.data.lastParticipated ?? '') || a.id.localeCompare(b.id)
  );
  return Object.entries(projectCategoryLabels).map(([id, title]) => ({
    id,
    title,
    projects: visible.filter((project) => projectCategory(project.id) === id),
  })).filter((group) => group.projects.length > 0);
}

export function sortByPubDateDesc(a: CollectionEntry<'blog'>, b: CollectionEntry<'blog'>) {
  return b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
}
