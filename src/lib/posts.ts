import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection(
    'posts',
    ({ data }) => import.meta.env.DEV || !data.draft,
  );
  return posts.sort(
    (left, right) =>
      right.data.pubDate.valueOf() - left.data.pubDate.valueOf() ||
      left.data.title.localeCompare(right.data.title, 'zh-CN'),
  );
}

const DATE_FORMAT = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Shanghai',
});

export function formatDate(date: Date): string {
  return DATE_FORMAT.format(date).replaceAll('-', '.');
}

export function shortDate(date: Date): string {
  return formatDate(date).slice(5);
}

export function yearOf(date: Date): number {
  return Number(formatDate(date).slice(0, 4));
}

export function readingMinutes(body: string = ''): number {
  const text = body.replace(/^```render[^\n]*\n[\s\S]*?^```[ \t]*$/gm, '');
  const chineseCharacters = text.match(/[\u4e00-\u9fff]/g)?.length ?? 0;
  const words = text.match(/[a-zA-Z0-9]+/g)?.length ?? 0;
  return Math.max(1, Math.ceil(chineseCharacters / 400 + words / 200));
}

export function getTags(posts: Post[]): [string, Post[]][] {
  const tagged = new Map<string, Post[]>();
  for (const post of posts) {
    for (const tag of new Set(post.data.tags)) {
      const group = tagged.get(tag);
      if (group) group.push(post);
      else tagged.set(tag, [post]);
    }
  }
  return [...tagged].sort(([left], [right]) =>
    left.localeCompare(right, 'zh-CN'),
  );
}

export function tagHref(tag: string): string {
  // A literal + is valid in a path; Astro preserves %2B when matching routes.
  return `/tags/${encodeURIComponent(tag).replaceAll('%2B', '+')}/`;
}
