// Simple unit tests for the game's fixed rule values.
// Author: Mohammed Bishtwan Khalil. Modules under test: backend/src/game/flip7Game.js and deck.js.
import { describe, it, expect } from 'vitest';
import { Game, TARGET_SCORE, FLIP7_BONUS, STATUS } from '../game/flip7Game.js';
import { ADD_MODIFIERS } from '../game/deck.js';

describe('game rule values', () => {
  it('ends the game at 200 points', () => {
    expect(TARGET_SCORE).toBe(200);
  });

  it('gives 15 bonus points for a Flip 7', () => {
    expect(FLIP7_BONUS).toBe(15);
  });

  it.each([2, 4, 6, 8, 10])('has a +%i modifier card', (value) => {
    expect(ADD_MODIFIERS).toContain(value);
  });

  it('does not let the player statuses be changed', () => {
    expect(Object.isFrozen(STATUS)).toBe(true);
  });

  it('refuses to create a game with no players', () => {
    expect(() => new Game({ playerIds: [] })).toThrow();
  });
});
