/// <reference types="bun" />
import { expect, test } from "bun:test";
import { placeCard } from "../lib/place-card";

const place = (rowTop: number, cardHeight: number, containerHeight = 500) =>
  placeCard({
    rowTop,
    rowBottom: rowTop + 30,
    cardHeight,
    containerHeight,
    gap: 6,
  });

test("opens below the row when it fits", () => {
  expect(place(100, 200)).toBe(136);
});

test("opens above a row near the bottom instead of growing the panel", () => {
  expect(place(420, 200)).toBe(214);
});

test("slides up to fit when neither side has room, growing only if taller than the panel", () => {
  expect(place(150, 400)).toBe(100);
  expect(place(150, 600)).toBe(0);
});
