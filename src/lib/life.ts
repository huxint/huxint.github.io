import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { posix } from 'node:path';
import { inlineExcerptHtml, inlineText } from './inline-markdown';
import { formatDate } from './posts';
import { joinLines } from './text';

export type Moment = CollectionEntry<'life'>;

export async function getMoments(): Promise<Moment[]> {
  const moments = await getCollection(
    'life',
    ({ data }) => import.meta.env.DEV || !data.draft,
  );
  return moments.sort(
    (left, right) =>
      right.data.date.valueOf() - left.data.date.valueOf() ||
      left.id.localeCompare(right.id),
  );
}

const weekdays = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai',
  weekday: 'short',
});

export function momentWeekday(moment: Moment): string {
  return weekdays.format(moment.data.date);
}

const stills = import.meta.glob<{ default: ImageMetadata }>(
  '/src/content/life/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}',
  { eager: true },
);
const videoFile = /\.(?:mp4|webm|mov)$/i;
const posters = new Map(
  Object.entries(stills).map(([path, image]) => [
    path.replace(/\.[^.]+$/, ''),
    image.default,
  ]),
);

export function momentMedia(moment: Moment) {
  const directory = posix.join('/', posix.dirname(moment.filePath ?? ''));
  const urls = [...(moment.body ?? '').matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)].map(
    ([, url]) => posix.join(directory, decodeURI(url)),
  );
  const images: ImageMetadata[] = [];
  let videos = 0;
  for (const path of urls) {
    const isVideo = videoFile.test(path);
    if (isVideo) videos++;
    const image = isVideo
      ? posters.get(path.replace(videoFile, ''))
      : stills[path]?.default;
    if (image) images.push(image);
  }
  return { images, photos: urls.length - videos, videos };
}

export function momentCover(moment: Moment): ImageMetadata | undefined {
  return momentMedia(moment).images[0];
}

function momentExcerptSource(moment: Moment): string {
  return joinLines(
    (moment.body ?? '')
      .replace(/^```[^\n]*\n[\s\S]*?^```[ \t]*$/gm, '')
      // A callout or tab marker names a box; it is not part of the text.
      .replace(/^\s*>\s*\[![A-Za-z]+\][-+]?.*$/gm, '')
      .replace(/^\[\^[^\]]+\]:.*$/gm, '')
      .replace(/\[\^[^\]]+\]/g, '')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/^\s*(?:>+|#{1,6}|[-*+]|\d+\.)\s+/gm, ''),
  );
}

export function momentExcerpt(moment: Moment, limit = 60): string {
  const source = momentExcerptSource(moment);
  const text = source ? inlineText(source) : '';
  if (!text) return `${formatDate(moment.data.date)} 的记录`;
  return text.length > limit ? `${text.slice(0, limit)}…` : text;
}

export function momentExcerptHtml(moment: Moment, limit = 140): string {
  const source = momentExcerptSource(moment);
  if (!source) return `${formatDate(moment.data.date)} 的记录`;
  return (
    inlineExcerptHtml(source, limit, { stickers: 'text' }) ||
    `${formatDate(moment.data.date)} 的记录`
  );
}
