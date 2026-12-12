import type { CollectionEntry } from 'astro:content';
import { projectCategoryLabels, siteConfig } from '../data/site-config';

const hiddenBlogIds = new Set(['first-post', 'second-post', 'third-post', 'markdown-style-guide', 'using-mdx']);
const resumeProjectsByHref = new Map(siteConfig.resumeProjects.map((project) => [project.href, project]));

export function isVisibleProject(project: CollectionEntry<'projects'>) {
  return project.id !== 'example-project';
}

export function isVisiblePost(post: CollectionEntry<'blog'>) {
  return !hiddenBlogIds.has(post.id);
}

export function getResumeProject(id: string) {
  return resumeProjectsByHref.get(`/projects/${id}`);
}

export function projectCategory(id: string) {
  return getResumeProject(id)?.category ?? 'other';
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
