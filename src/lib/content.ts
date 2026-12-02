import type { CollectionEntry } from 'astro:content';

const projectParticipationCutoff = '2026-06-17';
const hiddenBlogIds = new Set(['first-post', 'second-post', 'third-post', 'markdown-style-guide', 'using-mdx']);

export function isVisibleProject(project: CollectionEntry<'projects'>) {
  const { lastParticipated } = project.data;
  // ISO year and month prefixes precede a cutoff inside the same period.
  return project.id !== 'example-project' && lastParticipated !== undefined && lastParticipated > projectParticipationCutoff;
}

export function isVisiblePost(post: CollectionEntry<'blog'>) {
  return !hiddenBlogIds.has(post.id);
}

export function sortByParticipationDesc(a?: string, b?: string) {
  return (b ?? '').localeCompare(a ?? '');
}

export function sortByPubDateDesc(a: CollectionEntry<'blog'>, b: CollectionEntry<'blog'>) {
  return b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
}
