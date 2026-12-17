import { describe, it, expect } from "vitest";
import { buildDeck, shuffle, ADD_MODIFIERS, ACTIONS } from "../game/deck.js";

describe("buildDeck composition (Normal Mode)", () => {
  const deck = buildDeck();

  it("has exactly 94 cards", () => {
    expect(deck).toHaveLength(94);
  });

  it("has 79 number cards, 6 modifiers and 9 action cards", () => {
    expect(deck.filter((c) => c.kind === "number")).toHaveLength(79);
    expect(deck.filter((c) => c.kind === "modifier")).toHaveLength(6);
    expect(deck.filter((c) => c.kind === "action")).toHaveLength(9);
  });

  it("has one 0 and exactly N copies of each number N (1..12)", () => {
    const count = (v) =>
      deck.filter((c) => c.kind === "number" && c.value === v).length;
    expect(count(0)).toBe(1);
    for (let n = 1; n <= 12; n += 1) expect(count(n)).toBe(n);
  });

  it("has one of each modifier: +2 +4 +6 +8 +10 x2", () => {
    const labels = deck
      .filter((c) => c.kind === "modifier")
      .map((c) => c.modifier)
      .sort();
    expect(labels).toEqual([...ADD_MODIFIERS.map((n) => `+${n}`), "x2"].sort());
  });

  it("has three copies of each action card", () => {
    for (const action of ACTIONS) {
      expect(
        deck.filter((c) => c.kind === "action" && c.action === action),
      ).toHaveLength(3);
    }
  });

  it("gives every card a unique id from 0 to 93", () => {
    expect(deck.map((c) => c.id)).toEqual(
      Array.from({ length: 94 }, (_, i) => i),
    );
  });

  it("shuffle keeps the same 94 cards, only the order changes", () => {
    const shuffled = shuffle(buildDeck());
    expect(shuffled).toHaveLength(94);
    expect(new Set(shuffled.map((c) => c.id)).size).toBe(94);
  });
});
