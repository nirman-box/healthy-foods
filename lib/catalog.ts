export type CatalogRow = {
  catalog_id: string;
  name: string;
  slot: string;
};

export function uniqueCatalog<T extends { name: string; slot: string }>(rows: T[]): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const row of rows) {
    const key = `${row.name.trim().toLowerCase()}|${row.slot}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(row);
  }
  return unique;
}
