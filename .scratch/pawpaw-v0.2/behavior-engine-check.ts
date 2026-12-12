// Unit tests for the pure Behavior Engine.
// Run: node .scratch/pawpaw-v0.2/behavior-engine-check.ts
import assert from 'node:assert/strict';
import {
  canStartAutonomous,
  createBehaviorState,
  DEFAULT_DURATIONS,
  getBubbleForAnimation,
  reduceBehavior,
  type Animation,
  type BehaviorEvent,
  type BehaviorState,
  type Bubble,
} from '../../src/engine/behavior.ts';
import {
  createPetDetector,
  DEFAULT_PET_COOLDOWN_MS,
  DEFAULT_PET_WINDOW_MS,
} from '../../src/engine/petting.ts';

function step(state: BehaviorState, ...events: BehaviorEvent[]): BehaviorState {
  return events.reduce((acc, event) => reduceBehavior(acc, event), state);
}

// 1. Initial state & bubble mapping
{
  const s = createBehaviorState();
  assert.equal(s.animation, 'idle');
  assert.equal(s.bubble, null);
  assert.equal(s.paused, false);
  assert.equal(canStartAutonomous(s, 0), true);

  const expectedBubbles: Record<Animation, Bubble> = {
    idle: null,
    walk: null,
    click: null,
    typing: null,
    dizzy: null,
    sleeping: 'zzz',
    waking: null,
    petting: 'heart',
    happy: 'snack',
    grumpy: null,
  };
  for (const [anim, expected] of Object.entries(expectedBubbles) as [Animation, Bubble][]) {
    assert.equal(getBubbleForAnimation(anim), expected, `bubble for ${anim}`);
  }
}

// 2. Click reaction duration and recovery to idle or typing
{
  let s = createBehaviorState();
  s = reduceBehavior(s, { type: 'click', nowMs: 100 });
  assert.equal(s.animation, 'click');
  assert.equal(s.bubble, null);
  assert.equal(canStartAutonomous(s, 100), false);

  s = reduceBehavior(s, { type: 'tick', nowMs: 100 + DEFAULT_DURATIONS.clickMs - 1 });
  assert.equal(s.animation, 'click');

  s = reduceBehavior(s, { type: 'tick', nowMs: 100 + DEFAULT_DURATIONS.clickMs });
  assert.equal(s.animation, 'idle');
  assert.equal(canStartAutonomous(s, 100 + DEFAULT_DURATIONS.clickMs), true);

  // Typing recorded during click -> recovers to typing
  s = step(
    createBehaviorState(),
    { type: 'click', nowMs: 1000 },
    { type: 'typing', nowMs: 1100, active: true },
  );
  assert.equal(s.animation, 'click', 'typing does not interrupt active click');
  assert.equal(s.typing, true, 'typing flag is recorded during click');
  s = reduceBehavior(s, { type: 'tick', nowMs: 1000 + DEFAULT_DURATIONS.clickMs });
  assert.equal(s.animation, 'typing', 'recovers to typing after click expires');
}

// 3. Rapid-click teasing (4+ clicks within 2s -> grumpy) vs spaced clicks
{
  let s = createBehaviorState();
  s = step(
    s,
    { type: 'click', nowMs: 0 },
    { type: 'click', nowMs: 400 },
    { type: 'click', nowMs: 800 },
  );
  assert.equal(s.animation, 'click', '3 clicks remain click');

  s = reduceBehavior(s, { type: 'click', nowMs: 1200 });
  assert.equal(s.animation, 'grumpy', '4th click within 2s triggers grumpy');
  assert.equal(s.bubble, null);

  s = reduceBehavior(s, { type: 'tick', nowMs: 1200 + DEFAULT_DURATIONS.grumpyMs });
  assert.equal(s.animation, 'idle');

  // Spaced clicks outside 2s rolling window do not trigger grumpy
  let spaced = createBehaviorState();
  spaced = step(
    spaced,
    { type: 'click', nowMs: 0 },
    { type: 'click', nowMs: 700 },
    { type: 'click', nowMs: 1400 },
    { type: 'click', nowMs: 2100 },
  );
  assert.equal(spaced.animation, 'click', '4 clicks spanning >2s do not trigger grumpy');
}

// 4. Strict priority stack: dragging / dizzy > grumpy > petting / happy > click > waking > typing > walk > sleeping > idle
{
  // Walk interrupted by typing, click, pet, feed, tease, drag
  let s = step(createBehaviorState(), { type: 'startWalk', nowMs: 100, mode: 'autonomous' });
  assert.equal(s.animation, 'walk');
  assert.equal(canStartAutonomous(s, 100), false);

  s = reduceBehavior(s, { type: 'typing', nowMs: 200, active: true });
  assert.equal(s.animation, 'typing');
  assert.equal(s.walking, null);

  s = reduceBehavior(s, { type: 'click', nowMs: 300 });
  assert.equal(s.animation, 'click');

  // Pet interrupts click
  s = reduceBehavior(s, { type: 'pet', nowMs: 400 });
  assert.equal(s.animation, 'petting');
  assert.equal(s.bubble, 'heart');

  // Lower priority (click, walk, sleep, typing) blocked by petting
  s = step(
    s,
    { type: 'click', nowMs: 450 },
    { type: 'startWalk', nowMs: 460 },
    { type: 'sleep', nowMs: 470 },
  );
  assert.equal(s.animation, 'petting');

  // Feed interrupts click/typing/idle/walk, and also replaces petting when clicked from tray
  s = reduceBehavior(s, { type: 'feed', nowMs: 500 });
  assert.equal(s.animation, 'happy');
  assert.equal(s.bubble, 'snack');

  // Pet does not interrupt active happy
  s = reduceBehavior(s, { type: 'pet', nowMs: 550 });
  assert.equal(s.animation, 'happy');

  // Grumpy interrupts happy
  s = reduceBehavior(s, { type: 'tease', nowMs: 600 });
  assert.equal(s.animation, 'grumpy');
  assert.equal(s.bubble, null);

  // Feed and pet blocked by grumpy
  s = step(s, { type: 'feed', nowMs: 650 }, { type: 'pet', nowMs: 700 });
  assert.equal(s.animation, 'grumpy');

  // Dragging interrupts grumpy immediately
  s = reduceBehavior(s, { type: 'startDrag', nowMs: 800 });
  assert.equal(s.dragging, true);
  assert.equal(s.animation, 'idle');

  // All lower-priority events blocked during dragging
  s = step(
    s,
    { type: 'tease', nowMs: 810 },
    { type: 'feed', nowMs: 820 },
    { type: 'pet', nowMs: 830 },
    { type: 'click', nowMs: 840 },
    { type: 'startWalk', nowMs: 850 },
    { type: 'sleep', nowMs: 860 },
  );
  assert.equal(s.animation, 'idle');
  assert.equal(s.bubble, null);

  // Shake during drag -> dizzy, persists for dizzyMs after endDrag
  s = reduceBehavior(s, { type: 'shake', nowMs: 900 });
  assert.equal(s.animation, 'dizzy');
  assert.equal(s.dizzy, true);

  s = reduceBehavior(s, { type: 'endDrag', nowMs: 1000, dizzy: true });
  assert.equal(s.dragging, false);
  assert.equal(s.animation, 'dizzy');

  // Dizzy blocks everything lower, records typing
  s = step(
    s,
    { type: 'tease', nowMs: 1100 },
    { type: 'feed', nowMs: 1200 },
    { type: 'pet', nowMs: 1300 },
    { type: 'click', nowMs: 1400 },
    { type: 'startWalk', nowMs: 1500 },
    { type: 'sleep', nowMs: 1600 },
    { type: 'typing', nowMs: 1700, active: false },
  );
  assert.equal(s.animation, 'dizzy');

  s = reduceBehavior(s, { type: 'tick', nowMs: 1000 + DEFAULT_DURATIONS.dizzyMs });
  assert.equal(s.dizzy, false);
  assert.equal(s.animation, 'idle');
}

// 5. Sleep and wake transitions
{
  const sleeping = step(createBehaviorState(), { type: 'sleep', nowMs: 1000 });
  assert.equal(sleeping.sleeping, true);
  assert.equal(sleeping.animation, 'sleeping');
  assert.equal(sleeping.bubble, 'zzz');
  assert.equal(canStartAutonomous(sleeping, 1000), false);

  // Autonomous walk cannot start while sleeping
  assert.equal(reduceBehavior(sleeping, { type: 'startWalk', nowMs: 1100 }).animation, 'sleeping');

  // Dragging while sleeping wakes immediately (no waking animation)
  const draggedAwake = step(
    sleeping,
    { type: 'pointerDown', nowMs: 1200 },
    { type: 'startDrag', nowMs: 1210 },
  );
  assert.equal(draggedAwake.sleeping, false);
  assert.equal(draggedAwake.animation, 'idle');
  assert.equal(draggedAwake.bubble, null);
  const afterDrag = reduceBehavior(draggedAwake, { type: 'endDrag', nowMs: 1400, dizzy: false });
  assert.equal(afterDrag.animation, 'idle');

  // Typing while sleeping plays waking, then settles to typing (or idle if typing stops early)
  let wakeTyping = reduceBehavior(sleeping, { type: 'typing', nowMs: 2000, active: true });
  assert.equal(wakeTyping.sleeping, false);
  assert.equal(wakeTyping.animation, 'waking');
  assert.equal(wakeTyping.bubble, null);
  wakeTyping = reduceBehavior(wakeTyping, { type: 'tick', nowMs: 2000 + DEFAULT_DURATIONS.wakingMs });
  assert.equal(wakeTyping.animation, 'typing');

  let wakeTypingStopped = step(
    sleeping,
    { type: 'typing', nowMs: 2000, active: true },
    { type: 'typing', nowMs: 2200, active: false },
    { type: 'tick', nowMs: 2000 + DEFAULT_DURATIONS.wakingMs },
  );
  assert.equal(wakeTypingStopped.animation, 'idle');

  // Clicking while sleeping plays waking, then settles to idle
  let wakeClick = step(
    sleeping,
    { type: 'pointerDown', nowMs: 3000 },
    { type: 'click', nowMs: 3050 },
  );
  assert.equal(wakeClick.sleeping, false);
  assert.equal(wakeClick.animation, 'waking');
  wakeClick = reduceBehavior(wakeClick, { type: 'tick', nowMs: 3050 + DEFAULT_DURATIONS.wakingMs });
  assert.equal(wakeClick.animation, 'idle');

  // Petting while sleeping plays waking, then settles to idle
  let wakePet = reduceBehavior(sleeping, { type: 'pet', nowMs: 4000 });
  assert.equal(wakePet.sleeping, false);
  assert.equal(wakePet.animation, 'waking');
  wakePet = reduceBehavior(wakePet, { type: 'tick', nowMs: 4000 + DEFAULT_DURATIONS.wakingMs });
  assert.equal(wakePet.animation, 'idle');

  // Feeding while sleeping wakes directly into happy + snack bubble
  const wakeFeed = reduceBehavior(sleeping, { type: 'feed', nowMs: 5000 });
  assert.equal(wakeFeed.sleeping, false);
  assert.equal(wakeFeed.animation, 'happy');
  assert.equal(wakeFeed.bubble, 'snack');

  // Duplicate sleep while sleeping is a no-op; typing: false keeps Pawpaw asleep
  const stillSleeping = step(
    sleeping,
    { type: 'sleep', nowMs: 5100 },
    { type: 'typing', nowMs: 5200, active: false },
  );
  assert.equal(stillSleeping.sleeping, true);
  assert.equal(stillSleeping.animation, 'sleeping');
  assert.equal(stillSleeping.bubble, 'zzz');

  // After waking and returning to idle, a subsequent sleep event puts Pawpaw back to sleep
  const resleep = reduceBehavior(wakeClick, { type: 'sleep', nowMs: 6000 });
  assert.equal(resleep.sleeping, true);
  assert.equal(resleep.animation, 'sleeping');
  assert.equal(resleep.bubble, 'zzz');
}

// 6. Pause semantics
{
  // Pause stops active walk
  let pausedFromWalk = step(
    createBehaviorState(),
    { type: 'startWalk', nowMs: 100, mode: 'curiosity' },
    { type: 'setPaused', nowMs: 200, paused: true },
  );
  assert.equal(pausedFromWalk.paused, true);
  assert.equal(pausedFromWalk.animation, 'idle');
  assert.equal(canStartAutonomous(pausedFromWalk, 200), false);

  // Pause wakes sleeping Pawpaw to resting state (typing or idle)
  const pausedFromSleep = step(
    createBehaviorState(),
    { type: 'sleep', nowMs: 100 },
    { type: 'setPaused', nowMs: 200, paused: true },
  );
  assert.equal(pausedFromSleep.sleeping, false);
  assert.equal(pausedFromSleep.animation, 'idle');
  assert.equal(pausedFromSleep.bubble, null);

  // While paused: autonomous walk, curiosity, and sleep are blocked
  const stillPaused = step(
    pausedFromWalk,
    { type: 'startWalk', nowMs: 300, mode: 'autonomous' },
    { type: 'startWalk', nowMs: 310, mode: 'curiosity' },
    { type: 'sleep', nowMs: 320 },
  );
  assert.equal(stillPaused.animation, 'idle');
  assert.equal(stillPaused.sleeping, false);

  // While paused: direct interactions & typing still work normally
  let s = reduceBehavior(stillPaused, { type: 'click', nowMs: 400 });
  assert.equal(s.animation, 'click');
  s = reduceBehavior(s, { type: 'pet', nowMs: 500 });
  assert.equal(s.animation, 'petting');
  assert.equal(s.bubble, 'heart');
  s = reduceBehavior(s, { type: 'feed', nowMs: 600 });
  assert.equal(s.animation, 'happy');
  assert.equal(s.bubble, 'snack');
  s = reduceBehavior(s, { type: 'tease', nowMs: 700 });
  assert.equal(s.animation, 'grumpy');
  s = reduceBehavior(s, { type: 'typing', nowMs: 800, active: true });
  assert.equal(s.animation, 'grumpy');
  s = reduceBehavior(s, { type: 'tick', nowMs: 700 + DEFAULT_DURATIONS.grumpyMs });
  assert.equal(s.animation, 'typing');
  s = step(
    s,
    { type: 'startDrag', nowMs: 3000 },
    { type: 'shake', nowMs: 3100 },
    { type: 'endDrag', nowMs: 3200, dizzy: true },
  );
  assert.equal(s.animation, 'dizzy');
  s = reduceBehavior(s, { type: 'tick', nowMs: 3200 + DEFAULT_DURATIONS.dizzyMs });
  assert.equal(s.animation, 'typing');
  s = reduceBehavior(s, { type: 'typing', nowMs: 6000, active: false });
  assert.equal(s.animation, 'idle');

  // Unpausing restores autonomous eligibility
  s = reduceBehavior(s, { type: 'setPaused', nowMs: 6100, paused: false });
  assert.equal(s.paused, false);
  assert.equal(canStartAutonomous(s, 6100), true);
}

// 7. Pointer cancel cleans up pointerActive without triggering click
{
  let s = step(
    createBehaviorState(),
    { type: 'startWalk', nowMs: 100 },
    { type: 'pointerDown', nowMs: 150 },
  );
  assert.equal(s.animation, 'idle');
  assert.equal(s.walking, null);
  assert.equal(canStartAutonomous(s, 150), false);
  s = reduceBehavior(s, { type: 'pointerCancel', nowMs: 200 });
  assert.equal(s.animation, 'idle');
  assert.equal(canStartAutonomous(s, 200), true);
}

// 8. Pause preserves typing and active reactions until expiry, and sleep respects walk/reactions
{
  const typingPaused = step(
    createBehaviorState(),
    { type: 'typing', nowMs: 100, active: true },
    { type: 'setPaused', nowMs: 200, paused: true },
  );
  assert.equal(typingPaused.animation, 'typing');
  assert.equal(canStartAutonomous(typingPaused, 200), false);

  const clickThenPause = step(
    createBehaviorState(),
    { type: 'click', nowMs: 1000 },
    { type: 'setPaused', nowMs: 1100, paused: true },
  );
  assert.equal(clickThenPause.animation, 'click');
  const afterExpiry = reduceBehavior(clickThenPause, {
    type: 'tick',
    nowMs: 1000 + DEFAULT_DURATIONS.clickMs,
  });
  assert.equal(afterExpiry.animation, 'idle');
  assert.equal(canStartAutonomous(afterExpiry, 1000 + DEFAULT_DURATIONS.clickMs), false);

  // Sleep is blocked while walking, typing, or in a timed reaction
  const walkingState = reduceBehavior(createBehaviorState(), { type: 'startWalk', nowMs: 100 });
  assert.equal(reduceBehavior(walkingState, { type: 'sleep', nowMs: 200 }).animation, 'walk');

  const typingState = reduceBehavior(createBehaviorState(), { type: 'typing', nowMs: 100, active: true });
  assert.equal(reduceBehavior(typingState, { type: 'sleep', nowMs: 200 }).animation, 'typing');

  const clickState = reduceBehavior(createBehaviorState(), { type: 'click', nowMs: 100 });
  assert.equal(canStartAutonomous(clickState, 100), false);
  assert.equal(canStartAutonomous(clickState, 100 + DEFAULT_DURATIONS.clickMs), true);
}

// 9. Hover-rub pet detector (upper half, buttons === 0, reversals >= 8px, cooldown, reset)
{
  const pet = createPetDetector();

  // Lower half (localY > 48) is ignored
  assert.equal(pet.onMove(20, 60, 0, 0), false);
  assert.equal(pet.onMove(40, 60, 0, 50), false);
  assert.equal(pet.onMove(20, 60, 0, 100), false);
  assert.equal(pet.onMove(40, 60, 0, 150), false);

  // Mouse button pressed (buttons !== 0) is ignored
  assert.equal(pet.onMove(20, 24, 1, 200), false);
  assert.equal(pet.onMove(40, 24, 1, 250), false);
  assert.equal(pet.onMove(20, 24, 1, 300), false);
  assert.equal(pet.onMove(40, 24, 1, 350), false);

  // Small jitter (< 8px) in upper half does not trigger
  assert.equal(pet.onMove(30, 24, 0, 400), false);
  assert.equal(pet.onMove(35, 24, 0, 440), false);
  assert.equal(pet.onMove(30, 24, 0, 480), false);
  assert.equal(pet.onMove(35, 24, 0, 520), false);

  // Upper half with 2 reversals >= 8px triggers
  pet.reset();
  assert.equal(pet.onMove(20, 24, 0, 1000), false);
  assert.equal(pet.onMove(36, 24, 0, 1050), false);
  assert.equal(pet.onMove(24, 24, 0, 1100), false); // reversal 1
  assert.equal(pet.onMove(38, 24, 0, 1150), true);  // reversal 2 -> trigger!

  // Cooldown prevents immediate re-trigger
  assert.equal(pet.onMove(20, 24, 0, 1200), false);
  assert.equal(pet.onMove(40, 24, 0, 1250), false);
  assert.equal(pet.onMove(20, 24, 0, 1300), false);
  assert.equal(pet.onMove(40, 24, 0, 1350), false);

  // Re-triggers once cooldown expires
  const afterCooldown = 1150 + DEFAULT_PET_COOLDOWN_MS;
  assert.equal(pet.onMove(20, 24, 0, afterCooldown), false);
  assert.equal(pet.onMove(36, 24, 0, afterCooldown + 50), false);
  assert.equal(pet.onMove(22, 24, 0, afterCooldown + 100), false);
  assert.equal(pet.onMove(38, 24, 0, afterCooldown + 150), true);

  // Reset clears partial reversal state
  const afterReset = afterCooldown + 150 + DEFAULT_PET_COOLDOWN_MS;
  assert.equal(pet.onMove(20, 24, 0, afterReset), false);
  assert.equal(pet.onMove(36, 24, 0, afterReset + 50), false);
  assert.equal(pet.onMove(22, 24, 0, afterReset + 100), false); // 1 reversal stored
  pet.reset();
  assert.equal(pet.onMove(38, 24, 0, afterReset + 150), false); // fresh start, not a trigger
  assert.equal(pet.onMove(22, 24, 0, afterReset + 200), false); // dir +1 established only after next stroke

  // Reversals spaced past rolling window expire
  const petWindow = createPetDetector();
  assert.equal(petWindow.onMove(20, 24, 0, 0), false);
  assert.equal(petWindow.onMove(36, 24, 0, 50), false);
  assert.equal(petWindow.onMove(22, 24, 0, 100), false); // reversal 1 at 100ms
  assert.equal(petWindow.onMove(38, 24, 0, 100 + DEFAULT_PET_WINDOW_MS + 10), false); // reversal 1 expired
}

console.log('behavior-engine-check: PASS');
