import { it } from 'vitest';
import assert from 'node:assert/strict';
import { roomErrorMessage } from '../features/lobby/roomMessages.js';
import { signInErrorMessage, isValidNickname } from '../features/auth/authMessages.js';
import { describeEvent, actionName } from '../features/game/describeEvent.js';

// Test 1: Known room error codes
it('turns known room error codes into friendly text', () => {
  const cases = [
    [{ code: 'ROOM_NOT_FOUND' }, 'No room with that code exists. Check the code and try again.'],
    [{ code: 'ROOM_FULL' }, 'That room is full.'],
    [{ code: 'NOT_CREATOR' }, 'Only the host can do that.'],
    [{ code: 'NETWORK_ERROR' }, 'Cannot reach the server. Check your connection.']
  ];
  for (const [error, expected] of cases) {
    assert.equal(roomErrorMessage(error), expected);
  }
});

// Test 2: Room error fallbacks
it('falls back to the server message, then to a generic one', () => {
  // The friendly text wins over whatever the server sent.
  assert.equal(
    roomErrorMessage({ code: 'ROOM_FULL', message: 'raw server text' }),
    'That room is full.'
  );
  assert.equal(roomErrorMessage({ code: 'BRAND_NEW_CODE', message: 'Server says no' }), 'Server says no');
  assert.equal(roomErrorMessage({ code: 'BRAND_NEW_CODE' }), 'Something went wrong.');
  assert.equal(roomErrorMessage({}), 'Something went wrong.');
  assert.equal(roomErrorMessage(null), 'Something went wrong.');
  assert.equal(roomErrorMessage(undefined), 'Something went wrong.');
});

// Test 3: Sign-in error codes
it('explains sign-in errors without ever showing the raw code', () => {
  assert.equal(
    signInErrorMessage('OAUTH_ACCESS_DENIED'),
    'Google sign-in was cancelled. You can try again whenever you like.'
  );
  assert.equal(signInErrorMessage('EMAIL_IN_USE'), 'This email address already belongs to another Flip 7 account.');

  const generic = signInErrorMessage('GOOGLE_AUTH_FAILED');
  const unknown = signInErrorMessage('SOMETHING_ODD');
  assert.equal(unknown, generic);
  assert.ok(!unknown.includes('SOMETHING_ODD'));

  // No code in the URL means there is nothing to show.
  assert.equal(signInErrorMessage(''), null);
  assert.equal(signInErrorMessage(null), null);
  assert.equal(signInErrorMessage(undefined), null);
});

// Test 4: Nickname rule
it('accepts only 3-20 letters, numbers, underscores or hyphens', () => {
  const good = ['abc', 'Player_1', 'red-fox', 'a'.repeat(20), 'Zoë', 'آرمان', '123'];
  const bad = ['ab', 'a'.repeat(21), 'two words', 'no!', 'dot.name', '', 'tab\tname'];
  for (const name of good) assert.equal(isValidNickname(name), true, name);
  for (const name of bad) assert.equal(isValidNickname(name), false, name);
});

// Test 5: Action names
it('gives action cards their display names', () => {
  assert.equal(actionName('freeze'), 'Freeze');
  assert.equal(actionName('flip_three'), 'Flip Three');
  assert.equal(actionName('second_chance'), 'Second Chance');
  // Unknown actions are passed through unchanged.
  assert.equal(actionName('mystery'), 'mystery');
});

// Test 6: Activity feed lines not covered elsewhere
it('describes the less common game events', () => {
  const names = { 1: 'Maya', 2: 'Sam', 3: 'Lee' };
  const nameOf = (id) => names[id];
  const cases = [
    [{ type: 'second_chance_discarded', playerId: 2 }, "Sam's spare Second Chance is discarded."],
    [
      { type: 'action_set_aside', playerId: 1, card: { label: 'Freeze' } },
      'Maya draws Freeze; it waits until the three cards are drawn.'
    ],
    [{ type: 'deck_reshuffled' }, 'The discard pile is shuffled into a new deck.'],
    [{ type: 'round_scored' }, 'The round is over. Scores are in.'],
    // A shared win does not name a single winner.
    [{ type: 'match_completed', winnerIds: [1, 3] }, 'The match is over.']
  ];
  for (const [event, expected] of cases) {
    assert.equal(describeEvent(event, nameOf), expected);
  }
});

// Test 7: Name lookups only when needed
it('only looks up names for players the event mentions', () => {
  const asked = [];
  const nameOf = (id) => {
    asked.push(id);
    return `P${id}`;
  };
  describeEvent({ type: 'deck_reshuffled' }, nameOf);
  assert.deepEqual(asked, []);
  describeEvent({ type: 'second_chance_given', playerId: 1, targetId: 2 }, nameOf);
  assert.deepEqual(asked, [1, 2]);
});
