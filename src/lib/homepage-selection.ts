import type { HomeBlock, HomeCard } from "./homepage-config";

export function selectHomepageCards(
  blocks: HomeBlock[],
  pins: { blockKey: string; card: HomeCard }[],
  fallback: Partial<Record<HomeBlock["kind"], HomeCard[]>>,
) {
  const seen = new Set<string>();
  const manual = new Map<string, HomeCard[]>();
  const cardBlock = (block: HomeBlock) => block.enabled &&
    !["hero", "categories", "channels", "note"].includes(block.kind);
  const takeUnique = (cards: HomeCard[], limit: number) => {
    const result: HomeCard[] = [];
    for (const card of cards) {
      const key = card.contentKey ?? card.href;
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(card);
      if (result.length >= limit) break;
    }
    return result;
  };

  // Reserve only pins that will actually be displayed, even when their section
  // is below an automatic section. Hidden and overflowing pins reserve nothing.
  for (const block of blocks) {
    if (!cardBlock(block)) continue;
    manual.set(block.key, takeUnique(
      pins.filter(pin => pin.blockKey === block.key).map(pin => pin.card), block.limit,
    ));
  }
  return blocks.map(block => {
    const pinned = manual.get(block.key) ?? [];
    const cards = !cardBlock(block) ? [] : pinned.length ? pinned :
      takeUnique(fallback[block.kind] ?? [], block.limit);
    return { ...block, cards };
  });
}
