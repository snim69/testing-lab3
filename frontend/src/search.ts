export function filterProducts<T extends { title: string }>(products: T[], query: string): T[] {
  const normalized = query.trim().toLowerCase();
  return products.filter((product) => product.title.toLowerCase().includes(normalized));
}
