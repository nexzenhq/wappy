/**
 * Where a tech card opens, in container pixels, so the panel shifts least:
 * below its row if it fits, else above, else slid up as far as it fits
 * (covering the row). Only a card taller than the panel makes it grow.
 */
export const placeCard = ({
  rowTop,
  rowBottom,
  cardHeight,
  containerHeight,
  gap,
}: {
  rowTop: number;
  rowBottom: number;
  cardHeight: number;
  containerHeight: number;
  gap: number;
}) => {
  const below = rowBottom + gap;
  if (below + cardHeight <= containerHeight) return below;
  const above = rowTop - gap - cardHeight;
  if (above >= 0) return above;
  return Math.max(0, containerHeight - cardHeight);
};
