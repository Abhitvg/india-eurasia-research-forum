// Three-way merge so two editors working at the same time do not overwrite each other.
// base = what the editor loaded, mine = what they are saving, theirs = what is published now.
type Json = unknown;

const isObject = (v: Json): v is Record<string, Json> => !!v && typeof v === 'object' && !Array.isArray(v);

export function sameValue(a: Json, b: Json): boolean {
  if (a === b) return true;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((v, i) => sameValue(v, b[i]));
  if (!isObject(a) || !isObject(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => k in b && sameValue(a[k], b[k]));
}

const hasIds = (list: Json[]): list is Record<string, Json>[] => {
  const ids = list.map((v) => (isObject(v) ? v.id : undefined));
  return ids.every((id) => typeof id === 'string' && id) && new Set(ids).size === ids.length;
};

export function merge(base: Json, mine: Json, theirs: Json, path = ''): { value: Json; conflicts: string[] } {
  if (sameValue(mine, theirs) || sameValue(theirs, base)) return { value: mine, conflicts: [] };
  if (sameValue(mine, base)) return { value: theirs, conflicts: [] };

  const conflicts: string[] = [];

  if (isObject(base) && isObject(mine) && isObject(theirs)) {
    const value: Record<string, Json> = {};
    for (const key of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
      const result = merge(base[key], mine[key], theirs[key], path ? `${path}.${key}` : key);
      if (result.value !== undefined) value[key] = result.value;
      conflicts.push(...result.conflicts);
    }
    return { value, conflicts };
  }

  // Lists of articles are merged entry by entry, matched on id.
  if (Array.isArray(base) && Array.isArray(mine) && Array.isArray(theirs) && hasIds(base) && hasIds(mine) && hasIds(theirs)) {
    const byId = (list: Record<string, Json>[]) => new Map(list.map((v) => [v.id as string, v]));
    const [b, m, t] = [byId(base), byId(mine), byId(theirs)];
    const value: Json[] = [];
    const order = [...theirs.map((v) => v.id as string), ...mine.map((v) => v.id as string).filter((id) => !t.has(id))];
    for (const id of order) {
      const result = merge(b.get(id), m.get(id), t.get(id), `${path}[${id}]`);
      if (result.value !== undefined) value.push(result.value);
      conflicts.push(...result.conflicts);
    }
    return { value, conflicts };
  }

  return { value: theirs, conflicts: [path || 'content'] };
}
