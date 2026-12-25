declare global {
  interface Window {
    glide: <State extends Record<string, number>>(
      state: State,
      draw: (state: State) => void,
      pace?: number,
    ) => (next: Partial<State>, now?: boolean) => void;
    arrive: (run: () => void) => void;
    drag: (
      knob: HTMLElement,
      to: (x: number, y: number) => void,
      by: (dx: number, dy: number) => void,
    ) => void;
  }
}

// What a figure's own script can call. render-blocks.ts writes this function
// into every frame as text, so it can use nothing from outside itself.
//
//   glide(state, draw)  draws the numbers in `state`, and returns a function
//                       that moves them to new values, drawing on the way
//   arrive(run)         calls `run` once the reader gets to the figure
//   drag(knob, to, by)  to(x, y) as the knob is dragged, by(dx, dy) for arrows
//
// It also plays the slider in a .timeline box, for which the figure only listens to
// the slider's input events:
//
//   <div class="timeline" data-ms="2400" data-auto>
//     <button type="button" class="play" aria-label="播放"></button>
//     <input type="range" min="0" max="1000" value="1000" aria-label="进度" />
//   </div>
//
// With data-auto it plays once when the reader arrives. Two events on the box
// drive it from a script: `replay` plays it from the start, `finish` goes
// straight to the end.
export function figureRuntime(): void {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Whether things go straight to where they are going.
  let still = reduced.matches;
  reduced.addEventListener('change', () => (still = reduced.matches));

  const waiting: (() => void)[] = [];
  // Sent by the page; `detail` is set when it is about to be printed.
  window.addEventListener('arrive', (event) => {
    still ||= Boolean((event as CustomEvent).detail);
    for (const run of waiting.splice(0)) run();
    still = reduced.matches;
  });
  window.arrive = (run) => {
    if (still) run();
    else waiting.push(run);
  };

  // A critically damped spring on every number: a change of course midway
  // bends, and nothing overshoots.
  window.glide = (state, draw, pace = 15) => {
    type Key = keyof typeof state;
    const target = { ...state };
    const speed = new Map<Key, number>();
    let frame = 0;
    let last = 0;
    const step = (now: number): void => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      const fade = Math.exp(-pace * dt);
      last = now;
      let moving = false;
      for (const key of Object.keys(target) as Key[]) {
        const gap = state[key] - target[key];
        const push = ((speed.get(key) ?? 0) + pace * gap) * dt;
        const left = (gap + push) * fade;
        const pull = ((speed.get(key) ?? 0) - pace * push) * fade;
        const settled = Math.abs(left) < 0.002 && Math.abs(pull) < 0.02;
        state[key] = (target[key] +
          (settled ? 0 : left)) as (typeof state)[Key];
        speed.set(key, settled ? 0 : pull);
        moving ||= !settled;
      }
      draw(state);
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    draw(state);
    return (next, now = still) => {
      Object.assign(target, next);
      if (now) {
        cancelAnimationFrame(frame);
        frame = 0;
        speed.clear();
        draw(Object.assign(state, target));
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
  };

  // `to` gets pixels from the corner of the box the knob is placed in; `by`
  // gets a step to the right or up, five of them while Shift is held.
  window.drag = (knob, to, by) => {
    knob.addEventListener('pointerdown', (event) => {
      if (event.button) return;
      const box = knob.offsetParent!.getBoundingClientRect();
      const grip = knob.getBoundingClientRect();
      const x = box.left + event.clientX - grip.left - grip.width / 2;
      const y = box.top + event.clientY - grip.top - grip.height / 2;
      const move = (event: PointerEvent): void =>
        to(event.clientX - x, event.clientY - y);
      knob.setPointerCapture(event.pointerId);
      knob.addEventListener('pointermove', move);
      knob.addEventListener(
        'lostpointercapture',
        () => knob.removeEventListener('pointermove', move),
        { once: true },
      );
    });
    knob.addEventListener('keydown', (event) => {
      const x = { ArrowLeft: -1, ArrowRight: 1 }[event.key] ?? 0;
      const y = { ArrowDown: -1, ArrowUp: 1 }[event.key] ?? 0;
      if (!x && !y) return;
      event.preventDefault();
      const size = event.shiftKey ? 5 : 1;
      by(x * size, y * size);
    });
  };

  const bindTimeline = (box: HTMLElement): void => {
    const button = box.querySelector<HTMLButtonElement>('.play')!;
    const range = box.querySelector<HTMLInputElement>('input[type="range"]')!;
    let frame = 0;
    const show = (value: number): void => {
      const before = range.value;
      range.value = String(value);
      if (range.value !== before)
        range.dispatchEvent(new Event('input', { bubbles: true }));
    };
    const stop = (): void => {
      cancelAnimationFrame(frame);
      frame = 0;
      button.ariaPressed = 'false';
    };
    const play = (): void => {
      const min = Number(range.min);
      const max = Number(range.max);
      if (still) return show(max);
      const from = Number(range.value) >= max ? min : Number(range.value);
      const length =
        (Number(box.dataset.ms ?? 2400) * (max - from)) / (max - min);
      let start: number | undefined;
      const step = (now: number): void => {
        start ??= now;
        const progress = Math.min(1, (now - start) / length);
        show(from + (max - from) * progress);
        if (progress < 1) frame = requestAnimationFrame(step);
        else stop();
      };
      show(from);
      button.ariaPressed = 'true';
      frame = requestAnimationFrame(step);
    };

    button.ariaPressed = 'false';
    button.addEventListener('click', () => (frame ? stop() : play()));
    // The reader takes the slider over. Events sent from here are not trusted.
    range.addEventListener('input', (event) => {
      if (event.isTrusted) stop();
    });
    box.addEventListener('replay', () => {
      stop();
      show(Number(range.min));
      play();
    });
    box.addEventListener('finish', () => {
      stop();
      show(Number(range.max));
    });
    if (box.dataset.auto === undefined || still) return;
    show(Number(range.min));
    window.arrive(play);
  };
  document.addEventListener('DOMContentLoaded', () =>
    document.querySelectorAll<HTMLElement>('.timeline').forEach(bindTimeline),
  );
}
