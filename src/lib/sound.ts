// Synthesized chess and trainer audio effects via Web Audio API.
// Avoids broken external audio dependencies and works 100% offline.

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type ChessSoundType =
  | 'move'
  | 'capture'
  | 'check'
  | 'checkmate'
  | 'stalemate'
  | 'castle'
  | 'promote'
  | 'correct'
  | 'wrong'
  | 'complete';

export type ChessHapticType = ChessSoundType | 'pickup';

const HAPTIC_PATTERNS: Record<ChessHapticType, number | number[]> = {
  pickup: 6,
  move: 10,
  castle: [10, 45, 10],
  capture: 18,
  promote: [12, 30, 18],
  check: [16, 35, 16],
  checkmate: [18, 40, 26, 40, 35],
  stalemate: [14, 35, 14],
  correct: [12, 30, 18],
  wrong: [26, 42, 26],
  complete: [15, 35, 22],
};

/**
 * Tactile mobile haptic feedback via Vibration API (safe no-op on desktop/unsupported browsers).
 */
export function triggerChessHaptic(type: ChessHapticType): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    navigator.vibrate(HAPTIC_PATTERNS[type]);
  } catch {
    // Ignore restricted/unsupported vibration calls
  }
}

export function playChessSound(type: ChessSoundType, enabled = true, skipHaptic = false): void {
  if (!skipHaptic) {
    triggerChessHaptic(type);
  }
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  switch (type) {
    case 'move': {
      // Crisp wooden piece tap
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.055);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
      break;
    }

    case 'capture': {
      // Deeper sharper impact
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
      break;
    }

    case 'castle': {
      playChessSound('move', true, true);
      setTimeout(() => playChessSound('move', true, true), 75);
      break;
    }

    case 'promote': {
      const notes = [440, 554.37, 659.25, 880]; // A4 C#5 E5 A5
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + i * 0.055;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.16, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.24);
      });
      break;
    }

    case 'check': {
      // Crisp wooden impact + unmistakable sharp double check alert tone
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(210, now);
      thud.frequency.exponentialRampToValueAtTime(75, now + 0.055);
      thudGain.gain.setValueAtTime(0.2, now);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      thud.connect(thudGain);
      thudGain.connect(ctx.destination);
      thud.start(now);
      thud.stop(now + 0.065);

      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();
      ping.type = 'triangle';
      ping.frequency.setValueAtTime(740, now + 0.015);
      ping.frequency.exponentialRampToValueAtTime(493.88, now + 0.17);
      pingGain.gain.setValueAtTime(0.22, now + 0.015);
      pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      ping.connect(pingGain);
      pingGain.connect(ctx.destination);
      ping.start(now + 0.015);
      ping.stop(now + 0.2);
      break;
    }

    case 'checkmate': {
      // Dramatic unmistakable game-ending checkmate chord + deep resonance
      const bass = ctx.createOscillator();
      const bassGain = ctx.createGain();
      bass.type = 'triangle';
      bass.frequency.setValueAtTime(130.81, now); // C3
      bassGain.gain.setValueAtTime(0.26, now);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      bass.connect(bassGain);
      bassGain.connect(ctx.destination);
      bass.start(now);
      bass.stop(now + 0.68);

      const chord = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + i * 0.06;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.18, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.52);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.55);
      });
      break;
    }

    case 'stalemate': {
      // Distinct neutral draw/stalemate cadence (descending soft wooden tones)
      const notes = [392.0, 349.23, 329.63]; // G4 -> F4 -> E4
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + i * 0.11;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.17, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.26);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.28);
      });
      break;
    }

    case 'correct': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(783.99, now + 0.07); // G5
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.23);
      break;
    }

    case 'wrong': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(170, now);
      osc.frequency.linearRampToValueAtTime(125, now + 0.16);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
      break;
    }

    case 'complete': {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + i * 0.075;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.16, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
      });
      break;
    }
  }
}

export interface SoundChessLike {
  isCheckmate: () => boolean;
  isStalemate: () => boolean;
  isDraw: () => boolean;
  inCheck: () => boolean;
}

/**
 * Automatically plays the right chess sound (checkmate / stalemate / check / promote / castle / capture / move)
 * based on the board state immediately after a move.
 */
export function playSoundForMove(
  chessAfterMove: SoundChessLike,
  move?: { san?: string; captured?: string; promotion?: string } | null,
  enabled = true
): void {
  if (chessAfterMove.isCheckmate()) {
    playChessSound('checkmate', enabled);
    return;
  }
  if (chessAfterMove.isStalemate() || chessAfterMove.isDraw()) {
    playChessSound('stalemate', enabled);
    return;
  }
  if (chessAfterMove.inCheck()) {
    playChessSound('check', enabled);
    return;
  }
  if (move?.promotion) {
    playChessSound('promote', enabled);
    return;
  }
  if (move?.san?.startsWith('O-O')) {
    playChessSound('castle', enabled);
    return;
  }
  if (move?.captured || move?.san?.includes('x')) {
    playChessSound('capture', enabled);
    return;
  }
  playChessSound('move', enabled);
}
