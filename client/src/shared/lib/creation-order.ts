export function sortByCreatedAt<T extends { createdAt?: string }>(items: readonly T[]): T[] {
  return items.toSorted((a, b) => creationTime(a) - creationTime(b))
}
function creationTime(item: { createdAt?: string }): number {
  const timestamp = item.createdAt ? Date.parse(item.createdAt) : NaN
  return Number.isFinite(timestamp) ? timestamp : 0
}
