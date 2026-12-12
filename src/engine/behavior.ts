export type Animation =
  | 'idle'
  | 'walk'
  | 'click'
  | 'typing'
  | 'dizzy'
  | 'sleeping'
  | 'waking'
  | 'petting'
  | 'happy'
  | 'grumpy';

export type Bubble = 'zzz' | 'heart' | 'snack' | null;

export type WalkMode = 'autonomous' | 'curiosity';

export type TimedReactionKind = 'dizzy' | 'grumpy' | 'petting' | 'happy' | 'click' | 'waking';

export interface TimedReaction {
  kind: TimedReactionKind;
  expiresAt: number;
}

export interface BehaviorDurations {
  dizzyMs: number;
  grumpyMs: number;
  pettingMs: number;
  petCooldownMs: number;
  happyMs: number;
  clickMs: number;
  wakingMs: number;
  teaseWindowMs: number;
  teaseClickThreshold: number;
}

export const DEFAULT_DURATIONS: Readonly<BehaviorDurations> = {
  dizzyMs: 2400,
  grumpyMs: 1600,
  pettingMs: 1800,
  petCooldownMs: 0,
  happyMs: 2000,
  clickMs: 560,
  wakingMs: 700,
  teaseWindowMs: 2000,
  teaseClickThreshold: 4,
};

export interface BehaviorState {
  animation: Animation;
  bubble: Bubble;
  paused: boolean;
  typing: boolean;
  sleeping: boolean;
  dragging: boolean;
  dizzy: boolean;
  pointerActive: boolean;
  walking: WalkMode | null;
  reaction: TimedReaction | null;
  recentClickTimes: number[];
  petCooldownUntil: number;
}

export type BehaviorEvent =
  | { type: 'tick'; nowMs: number }
  | { type: 'pointerDown'; nowMs: number }
  | { type: 'pointerCancel'; nowMs: number }
  | { type: 'startDrag'; nowMs: number }
  | { type: 'shake'; nowMs: number }
  | { type: 'endDrag'; nowMs: number; dizzy?: boolean }
  | { type: 'click'; nowMs: number }
  | { type: 'pet'; nowMs: number }
  | { type: 'feed'; nowMs: number }
  | { type: 'tease'; nowMs: number }
  | { type: 'typing'; nowMs: number; active: boolean }
  | { type: 'sleep'; nowMs: number }
  | { type: 'wake'; nowMs: number }
  | { type: 'startWalk'; nowMs: number; mode?: WalkMode }
  | { type: 'endWalk'; nowMs: number }
  | { type: 'setPaused'; nowMs: number; paused: boolean };

/** Map the active animation to its overlay bubble, if any. */
export function getBubbleForAnimation(animation: Animation): Bubble {
  switch (animation) {
    case 'sleeping':
      return 'zzz';
    case 'petting':
      return 'heart';
    case 'happy':
      return 'snack';
    default:
      return null;
  }
}

/**
 * Derive the visible animation according to the strict priority stack:
 * dragging / dizzy > grumpy > petting / happy > click > waking > typing > walk / cursor-curiosity > sleeping > idle
 */
export function deriveAnimation(state: Omit<BehaviorState, 'animation' | 'bubble'>): Animation {
  if (state.dizzy || state.reaction?.kind === 'dizzy') return 'dizzy';
  if (state.dragging) return 'idle';
  if (state.reaction?.kind === 'grumpy') return 'grumpy';
  if (state.reaction?.kind === 'petting') return 'petting';
  if (state.reaction?.kind === 'happy') return 'happy';
  if (state.reaction?.kind === 'click') return 'click';
  if (state.reaction?.kind === 'waking') return 'waking';
  if (state.typing) return 'typing';
  if (state.walking !== null) return 'walk';
  if (state.sleeping) return 'sleeping';
  return 'idle';
}

function finalize(base: Omit<BehaviorState, 'animation' | 'bubble'>): BehaviorState {
  const animation = deriveAnimation(base);
  return {
    ...base,
    animation,
    bubble: getBubbleForAnimation(animation),
  };
}

/** Create the initial resting BehaviorState. */
export function createBehaviorState(paused = false): BehaviorState {
  return finalize({
    paused,
    typing: false,
    sleeping: false,
    dragging: false,
    dizzy: false,
    pointerActive: false,
    walking: null,
    reaction: null,
    recentClickTimes: [],
    petCooldownUntil: 0,
  });
}

function expireTimedState(
  state: BehaviorState,
  nowMs: number,
  durations: Readonly<BehaviorDurations>,
): BehaviorState {
  const reactionExpired = state.reaction !== null && nowMs >= state.reaction.expiresAt;
  const recentClickTimes = state.recentClickTimes.filter(
    (t) => nowMs - t <= durations.teaseWindowMs,
  );
  if (!reactionExpired && recentClickTimes.length === state.recentClickTimes.length) {
    return state;
  }
  const reaction = reactionExpired ? null : state.reaction;
  const dizzy = reactionExpired && !state.dragging ? false : state.dizzy;
  return finalize({
    ...state,
    reaction,
    dizzy,
    recentClickTimes,
  });
}

/**
 * Returns true only when Pawpaw is eligible to start autonomous behavior
 * (autonomous walk, cursor curiosity, or auto-sleep).
 */
export function canStartAutonomous(state: BehaviorState, nowMs?: number): boolean {
  const activeReaction =
    state.reaction !== null && (nowMs === undefined || nowMs < state.reaction.expiresAt);
  return (
    !state.paused &&
    !state.dragging &&
    !state.dizzy &&
    !state.sleeping &&
    !state.typing &&
    !state.pointerActive &&
    state.walking === null &&
    !activeReaction
  );
}

/** Returns the timestamp when the current timed reaction expires, or null. */
export function getNextExpiryMs(state: BehaviorState): number | null {
  return state.reaction ? state.reaction.expiresAt : null;
}

/** Pure state transition reducer for Pawpaw's Behavior Engine. */
export function reduceBehavior(
  prevState: BehaviorState,
  event: BehaviorEvent,
  durations: Readonly<BehaviorDurations> = DEFAULT_DURATIONS,
): BehaviorState {
  const state = expireTimedState(prevState, event.nowMs, durations);
  const { nowMs } = event;
  const isDragOrDizzy = state.dragging || state.dizzy || state.reaction?.kind === 'dizzy';

  switch (event.type) {
    case 'tick':
      return state;

    case 'pointerDown':
      return finalize({
        ...state,
        pointerActive: true,
        walking: null,
      });

    case 'pointerCancel':
      return finalize({
        ...state,
        pointerActive: false,
      });

    case 'startDrag':
      return finalize({
        ...state,
        pointerActive: false,
        dragging: true,
        sleeping: false,
        walking: null,
        reaction: state.reaction?.kind === 'dizzy' ? state.reaction : null,
      });

    case 'shake':
      if (!state.dragging) return state;
      return finalize({
        ...state,
        dizzy: true,
      });

    case 'endDrag': {
      const becameDizzy = event.dizzy ?? state.dizzy;
      return finalize({
        ...state,
        pointerActive: false,
        dragging: false,
        dizzy: becameDizzy,
        reaction: becameDizzy
          ? { kind: 'dizzy', expiresAt: nowMs + durations.dizzyMs }
          : null,
      });
    }

    case 'click': {
      if (isDragOrDizzy || state.reaction?.kind === 'grumpy') {
        return finalize({ ...state, pointerActive: false });
      }
      const recentClickTimes = [...state.recentClickTimes, nowMs];
      if (recentClickTimes.length >= durations.teaseClickThreshold) {
        return finalize({
          ...state,
          pointerActive: false,
          sleeping: false,
          walking: null,
          recentClickTimes: [],
          reaction: { kind: 'grumpy', expiresAt: nowMs + durations.grumpyMs },
        });
      }
      if (state.reaction?.kind === 'petting' || state.reaction?.kind === 'happy') {
        return finalize({ ...state, pointerActive: false, recentClickTimes });
      }
      if (state.sleeping) {
        return finalize({
          ...state,
          pointerActive: false,
          sleeping: false,
          walking: null,
          recentClickTimes,
          reaction: { kind: 'waking', expiresAt: nowMs + durations.wakingMs },
        });
      }
      return finalize({
        ...state,
        pointerActive: false,
        walking: null,
        recentClickTimes,
        reaction: { kind: 'click', expiresAt: nowMs + durations.clickMs },
      });
    }

    case 'pet': {
      if (
        isDragOrDizzy ||
        state.pointerActive ||
        state.reaction?.kind === 'grumpy' ||
        state.reaction?.kind === 'happy'
      ) {
        return state;
      }
      if (state.sleeping) {
        return finalize({
          ...state,
          sleeping: false,
          walking: null,
          reaction: { kind: 'waking', expiresAt: nowMs + durations.wakingMs },
        });
      }
      if (nowMs < state.petCooldownUntil && state.reaction?.kind !== 'petting') {
        return state;
      }
      return finalize({
        ...state,
        walking: null,
        reaction: { kind: 'petting', expiresAt: nowMs + durations.pettingMs },
        petCooldownUntil:
          durations.petCooldownMs > 0
            ? nowMs + durations.pettingMs + durations.petCooldownMs
            : 0,
      });
    }

    case 'feed':
      if (isDragOrDizzy || state.reaction?.kind === 'grumpy') {
        return state;
      }
      return finalize({
        ...state,
        sleeping: false,
        walking: null,
        reaction: { kind: 'happy', expiresAt: nowMs + durations.happyMs },
      });

    case 'tease':
      if (isDragOrDizzy) {
        return state;
      }
      return finalize({
        ...state,
        sleeping: false,
        walking: null,
        recentClickTimes: [],
        reaction: { kind: 'grumpy', expiresAt: nowMs + durations.grumpyMs },
      });

    case 'typing': {
      if (!event.active) {
        return finalize({
          ...state,
          typing: false,
        });
      }
      const nextBase = {
        ...state,
        typing: true,
        walking: null as WalkMode | null,
      };
      if (state.sleeping && !isDragOrDizzy && state.reaction === null) {
        return finalize({
          ...nextBase,
          sleeping: false,
          reaction: { kind: 'waking', expiresAt: nowMs + durations.wakingMs },
        });
      }
      return finalize(nextBase);
    }

    case 'sleep':
      if (state.sleeping || !canStartAutonomous(state, nowMs)) {
        return state;
      }
      return finalize({
        ...state,
        sleeping: true,
      });

    case 'wake':
      if (!state.sleeping || isDragOrDizzy) {
        return state;
      }
      return finalize({
        ...state,
        sleeping: false,
        reaction: { kind: 'waking', expiresAt: nowMs + durations.wakingMs },
      });

    case 'startWalk':
      if (!canStartAutonomous(state, nowMs)) {
        return state;
      }
      return finalize({
        ...state,
        walking: event.mode ?? 'autonomous',
      });

    case 'endWalk':
      if (state.walking === null) {
        return state;
      }
      return finalize({
        ...state,
        walking: null,
      });

    case 'setPaused':
      return finalize({
        ...state,
        paused: event.paused,
        walking: event.paused ? null : state.walking,
        sleeping: event.paused ? false : state.sleeping,
      });
  }
}
