import type { PublicationData } from './siteContent';
import { newestFirst } from '@/lib/dates';

/** What the listing cards need. Article bodies stay on the server. */
export type PublicationSummary = Pick<PublicationData, 'id' | 'title' | 'type' | 'date' | 'author' | 'description' | 'image' | 'region'>;

/** Shown when an article was published without a cover image. */
export const FALLBACK_IMAGE = '/og-image.webp';

export function summaries(publications: PublicationData[]): PublicationSummary[] {
  return newestFirst(publications).map(({ id, title, type, date, author, description, image, region }) => ({
    id, title, type, date, author, description, image: image || FALLBACK_IMAGE, region,
  }));
}

export const isBrics = (publication: { type: string }) => publication.type.trim().toLowerCase() === 'brics special articles';
