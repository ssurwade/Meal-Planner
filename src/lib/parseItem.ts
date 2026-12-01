/** "mushrooms, 200 g" → { name: "Mushrooms", amount: "200 g" }. Text before the first comma is the name. */
export function parseItem(text: string): { name: string; amount: string } {
  const [rawName, ...rest] = text.split(',');
  const name = rawName.trim().replace(/\s+/g, ' ');
  return { name: name.charAt(0).toUpperCase() + name.slice(1), amount: rest.join(',').trim() };
}
