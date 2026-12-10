import { slugify } from './validate.ts';

type Article = { author: string };
type Member = { name: string; image?: string; bio?: string; linkedin?: string };
type Team = { leadership: Member[]; advisor: Member; scholarlyNetwork: Member[]; technicalTeam: Member[] };

const key = (name: string) => name.replace(/\b(dr|prof)\.?\s+/gi, '').replace(/\s+/g, ' ').trim().toLowerCase();

export const authorSlug = (name: string) => slugify(key(name));

/** "IERF" is the organisation itself, not a person. */
export const isPerson = (name: string) => !!key(name) && !/^(ierf|india eurasia research forum)$/.test(key(name));

export const teamMembers = (team: Team): Member[] =>
  [...team.leadership, team.advisor, ...team.scholarlyNetwork, ...team.technicalTeam];

export const findMember = (team: Team, name: string) => teamMembers(team).find((member) => key(member.name) === key(name));

/** One entry per person who has written something, in order of first appearance. */
export function authorsOf<T extends Article>(publications: T[]) {
  const authors = new Map<string, { slug: string; name: string; articles: T[] }>();
  for (const article of publications) {
    if (!isPerson(article.author)) continue;
    const slug = authorSlug(article.author);
    if (!slug) continue;
    const entry = authors.get(slug) ?? { slug, name: article.author.trim(), articles: [] };
    entry.articles.push(article);
    authors.set(slug, entry);
  }
  return [...authors.values()];
}
