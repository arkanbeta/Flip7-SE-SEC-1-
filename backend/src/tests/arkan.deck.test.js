import { it } from 'vitest';
import assert from 'node:assert/strict';
import { buildDeck, shuffle, cardLabel } from '../game/deck.js';

// Test 1: Independent decks
it('creates independent decks for separate games', () => {
  const first = buildDeck();
  const second = buildDeck();
  first[0].value = 99;
  first.pop();
  assert.equal(second.length, 94);
  assert.equal(second[0].value, 0);
});

// Test 2: Predictable shuffle
it('shuffles cards correctly', () => {
  const cards = ['A', 'B', 'C', 'D'];
  const result = shuffle(cards, () => 0);
  assert.equal(result, cards);
  assert.deepEqual(cards, ['B', 'C', 'D', 'A']);
});

// Test 3: Deck integrity
it('preserves all cards after shuffling', () => {
  const cards = buildDeck();
  const original = structuredClone(cards);
  shuffle(cards, () => 0.37);
  assert.notDeepEqual(cards.map(c => c.id),
    original.map(c => c.id));
  assert.deepEqual(
    [...cards].sort((a, b) => a.id - b.id),
    original
  );
});

// Test 4: Edge cases
it('handles empty and single-card decks', () => {
  const empty = [];
  const single = [buildDeck()[0]];
  const rng = () => {
    throw new Error('Randomness not needed');
  };
  assert.equal(shuffle(empty, rng), empty);
  assert.deepEqual(empty, []);
  assert.equal(shuffle(single, rng), single);
  assert.deepEqual(single, [
    { id: 0, kind: 'number', value: 0 }
  ]);
});

// Test 5: Card labels
it('generates correct card labels', () => {
  const cases = [
    [{ kind: 'number', value: 0 }, '0'],
    [{ kind: 'number', value: 12 }, '12'],
    ...[2, 4, 6, 8, 10].map(n => [
      { kind: 'modifier', modifier: `+${n}` },
      `+${n}`
    ]),
    [{ kind: 'modifier', modifier: 'x2' }, 'x2'],
    [{ kind: 'action', action: 'freeze' }, 'Freeze'],
    [{ kind: 'action', action: 'flip_three' }, 'Flip Three'],
    [{ kind: 'action', action: 'second_chance' }, 'Second Chance']
  ];
  for (const [card, expected] of cases) {
    assert.equal(cardLabel(card), expected);
  }
});
