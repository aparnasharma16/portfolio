'use client';

import { wardrobe, type Outfit } from '@/components/miniMeWardrobe';
import { CloseIcon } from '@/components/icons';
import { IconTooltip } from '@/components/IconTooltip';
import {
  consumeJustShown,
  getMiniMeSize,
  getOutfitIndex,
  handleHideRequests,
  handleOutfitRequests,
  handleTrickRequests,
  miniMeSizes,
  setMiniMeHidden,
  setMiniMeSize,
  setOutfitIndex,
  storedOutfitIndex,
  useMiniMeHidden,
  useOutfitIndex,
} from '@/lib/mini-me';
import { onToastShown, showToast } from '@/components/Toast';
import { hobbies, miniMe } from '@/lib/portfolio-data';
import { usePrefersReducedMotion } from '@/lib/reduced-motion';
import { useIsDark } from '@/lib/theme';
import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/*
 * A small illustrated Aparna who lives on the page itself: she stands on real headings, cards,
 * buttons, chips, and images, on every route, in one of her real outfits (`miniMeWardrobe.ts`).
 * - She watches the cursor. Rest the cursor somewhere and she walks, or hops, to the heading
 *   above it. On touch screens, tap the page and she comes over.
 * - She has weight: the heading she lands on dips under her. Swipe the cursor through her
 *   fast and she's knocked over, and may tumble off the end onto the heading below.
 * - Scroll away and she pops back into view on the nearest heading; change page and she
 *   pops onto the new page's title, in a different outfit, and tells you what's on it.
 * - On phones her home is the bottom dock: she stands on it, walks over to the tab you
 *   tap, and comes back to it when you scroll away from wherever you sent her.
 * - Left alone, she does her hobbies (from `hobbies` in portfolio-data): coffee, music,
 *   painting, reading cross-legged, flipping pancakes, taking photos, or driving a little
 *   car along the heading. Much later she dozes off.
 * - Tap her for a speech bubble (lines from `miniMe`); tap three times quickly and she
 *   twirls into another outfit; press and hold for a trick. Pick her up and drop her on
 *   anything with an edge: she lands on the first surface she falls onto, and stays there a
 *   while instead of wandering straight back to a heading.
 * - Hover a social link or the resume and she says what's behind it.
 * - Keyboard: Tab to her, then Enter talks, T does a trick, arrows walk and hop between
 *   surfaces, + and - resize her. The × (on hover or focus) sends her away; ⌘K brings her back.
 * One rAF loop writes SVG attributes directly; React renders only when the outfit changes.
 * Reduced motion: she stands still on the page title and only talks.
 */

type Pt = { x: number; y: number };
/** Where she can stand (`left`..`right` at `y`), and the area that counts as "below it". */
type Perch = {
  el: Element;
  left: number;
  right: number;
  y: number;
  zoneL: number;
  zoneR: number;
  /** Fixed to the screen (the mobile dock): always in view, wherever the page scrolls. */
  fixed: boolean;
  /** A heading, a marked spot, a button link, or the dock: where she goes by herself. Other
   *  surfaces (cards, chips, images, plain buttons) hold her only when she's put there. */
  landmark: boolean;
};
type Hobby = keyof typeof miniMe.activities;
type Move = keyof typeof miniMe.moves;
type Activity = Hobby | Move | 'sleep' | 'wave' | 'twirl' | 'cheer' | 'startle' | null;
type Mode = 'idle' | 'walk' | 'air' | 'drag' | 'pop' | 'hang';

const LANDMARKS =
  'main h1, main h2, main [data-perch], main a[class*="elevation-button"], [data-mini-dock]';
/** Anything else with a top edge to stand on: cards, rows, buttons, chips, images, code. */
const SURFACES =
  'main :is(h3, button, a, img, pre, blockquote, article, li, [class*="rounded"], [class*="border"]), footer :is(a, button)';
const TEXT_PERCH = 'h1, h2, h3, [data-perch]';
/** After you put her somewhere, she stays at least this long before following the cursor. */
const STAY = 30_000;
/** Press and hold this long for a trick. */
const HOLD = 520;
const HOBBY_ACTIVITIES = hobbies
  .map((hobby) => hobby.icon)
  .filter((icon): icon is Hobby => icon in miniMe.activities);
const MOVES = Object.keys(miniMe.moves) as Move[];
const GRAVITY = 1400;
/** Hanging: how far below the header line her feet are, and how long a hand-over-hand reach is. */
const GRIP = 45;
const REACH = 9;
const HANG_TIRED = 20_000;
/**
 * Close enough to grab the header line when let go: hands a little below it, or up on or
 * over it. The drag hint uses the same zone, so it never promises a grab that won't happen.
 */
const canReachLine = (hands: number, line: number) => hands > line - 140 && hands < line + 44;
const HEIGHT = 50;
const HEADER = 56;
const SHOULDER = { x: 6.6, y: -24.8 };
const SHOULDER_TOP = { x: 5.1, y: -27.6 };
const UPPER = 5.6;
const FORE = 5.4;
const HIP = { x: 2, y: -9.5 };
const WAIST = { x: 3.9, y: -18.4 };
/** She's slim: the torso art is drawn wide and narrowed by this much. */
const SLIM = 0.8;
const SIT_DROP = 6.5;
const SLEEP_AFTER = 75_000;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp = (a: Pt, b: Pt, k: number) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) });
const approach = (v: number, to: number, rate: number, dt: number) =>
  v + (to - v) * (1 - Math.exp(-rate * dt));
const f = (n: number) => n.toFixed(2);
const pathOf = (pts: Pt[]) => 'M' + pts.map((p) => `${f(p.x)} ${f(p.y)}`).join('L');

/**
 * Two-bone IK: elbow and hand for a hand target, elbow bending away from the body.
 * Hanging, her shoulders lift (`lift`) and her arms stretch (`stretch`) to reach the line.
 */
function arm(side: 1 | -1, target: Pt, stretch = 1, lift = 0) {
  // Reaching overhead, the elbows point out to the sides instead of in across her face.
  const bend = target.y < -40 ? -1 : 1;
  const s = { x: SHOULDER.x * side, y: SHOULDER.y - lift };
  const upper = UPPER * stretch;
  const fore = FORE * stretch;
  const dx = target.x - s.x;
  const dy = target.y - s.y;
  const d = clamp(Math.hypot(dx, dy), 0.5, upper + fore - 0.05);
  const base = Math.atan2(dy, dx);
  const off = Math.acos(clamp((upper * upper + d * d - fore * fore) / (2 * upper * d), -1, 1));
  const a = base - side * off * bend;
  const elbow = { x: s.x + Math.cos(a) * upper, y: s.y + Math.sin(a) * upper };
  const hand = { x: s.x + Math.cos(base) * d, y: s.y + Math.sin(base) * d };
  return { top: { x: SHOULDER_TOP.x * side, y: SHOULDER_TOP.y }, s, elbow, hand };
}

/** Text perches stand on the first line's cap height; buttons on their top edge. */
function measure(el: Element, landmark = el.matches(LANDMARKS), cull = true): Perch | null {
  let rect: DOMRect | undefined;
  let y = 0;
  if (!landmark) {
    // Skip what can't be seen: closed rows, hidden routes, invisible or tiny things (and,
    // when listing, anything more than a screen away).
    const box = el.getBoundingClientRect();
    if (box.width < 24 || box.height < 10) return null;
    if (cull && (box.bottom < -innerHeight || box.top > innerHeight * 2)) return null;
    if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) return null;
  }
  if (el.matches(TEXT_PERCH)) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0);
    if (!rects.length) return null;
    const top = rects[0].top;
    const line = rects.filter((r) => Math.abs(r.top - top) < 2);
    const left = Math.min(...line.map((r) => r.left));
    const right = Math.max(...line.map((r) => r.right));
    rect = new DOMRect(left, top, right - left, rects[0].height);
    const size = parseFloat(getComputedStyle(el).fontSize);
    y = top + size * 0.2;
  } else {
    rect = el.getBoundingClientRect();
    y = rect.top;
  }
  if (!rect || rect.width < (landmark ? 28 : 24) || rect.height === 0) return null;
  // A heading's zone is its row (headings often sit in a flex row with a "View all" link).
  const box = (el.matches('h1, h2') ? (el.parentElement ?? el) : el).getBoundingClientRect();
  return {
    el,
    left: rect.left + scrollX,
    right: rect.right + scrollX,
    y: y + scrollY,
    zoneL: Math.min(box.left, rect.left) + scrollX,
    zoneR: Math.max(box.right, rect.right) + scrollX,
    fixed: el.matches('[data-mini-dock], [data-mini-floor]'),
    landmark,
  };
}

const timeOfDayLine = () => {
  const hour = new Date().getHours();
  const t = miniMe.timeOfDay;
  return hour < 5
    ? t.night
    : hour < 12
      ? t.morning
      : hour < 17
        ? t.afternoon
        : hour < 22
          ? t.evening
          : t.night;
};

/** She has weight: whatever she lands on dips a little and springs back. */
function dip(el: Element, amount: number) {
  if (!(el instanceof HTMLElement)) return;
  el.animate(
    [{ translate: '0 0' }, { translate: `0 ${amount.toFixed(1)}px` }, { translate: '0 0' }],
    { duration: 320, easing: 'cubic-bezier(0.3, 1.5, 0.5, 1)', composite: 'add' }
  );
}

const TOPS: Record<Outfit['top'], string> = {
  tee: 'M-5 -29.6Q0 -28.2 5 -29.6L9.8 -26.2L8.2 -22.9L6.2 -23.7L6.4 -18Q0 -16.9 -6.4 -18L-6.2 -23.7L-8.2 -22.9L-9.8 -26.2Z',
  bodice: 'M-5.4 -29.5Q0 -28.1 5.4 -29.5L6.8 -27.2L6.3 -18Q0 -16.9 -6.3 -18L-6.8 -27.2Z',
  tank: 'M-4.6 -29.2L-3.5 -29.2Q0 -26.6 3.5 -29.2L4.6 -29.2L6.5 -25.4L6.3 -18Q0 -16.9 -6.3 -18L-6.5 -25.4Z',
};

export function MiniMe() {
  const pathname = usePathname();
  const reduceMotion = usePrefersReducedMotion();
  const outfit = wardrobe[useOutfitIndex()];
  const hidden = useMiniMeHidden();
  // The × button calls into the loop to wave goodbye.
  const leaveRef = useRef<() => void>(() => setMiniMeHidden(true));
  // Reduced motion has no loop, so a new bubble asks for the one redraw that places it.
  const redrawRef = useRef<(() => void) | null>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const hitRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [bubble, setBubble] = useState<{ text: string; id: number } | null>(null);
  // The loop reads these without re-subscribing.
  const pathRef = useRef(pathname);
  const arriveRef = useRef(true);
  // Theme flips she reacts to (null: nothing new).
  const isDark = useIsDark();
  const themeRef = useRef<{ was: boolean | null; flipped: boolean | null }>({
    was: null,
    flipped: null,
  });
  useEffect(() => {
    const theme = themeRef.current;
    if (theme.was !== null && isDark !== null && isDark !== theme.was) theme.flipped = isDark;
    theme.was = isDark;
  }, [isDark]);

  useEffect(() => {
    pathRef.current = pathname;
    arriveRef.current = true;
  }, [pathname]);

  useLayoutEffect(() => {
    if (bubble) redrawRef.current?.();
  }, [bubble]);

  useEffect(() => {
    if (!bubble) return;
    const timer = window.setTimeout(() => setBubble(null), 3200);
    return () => window.clearTimeout(timer);
  }, [bubble]);

  useEffect(() => {
    const layer = layerRef.current;
    const svg = svgRef.current;
    const hit = hitRef.current;
    // Her box follows her: it holds the hit area and the × beside it.
    const box = hit?.parentElement;
    if (!layer || !svg || !hit || !box) return;
    const floorEl = layer.querySelector('[data-mini-floor]');
    const $ = <T extends Element>(name: string) => svg.querySelector(`[data-mm="${name}"]`) as T;
    const $$ = <T extends Element>(name: string) =>
      Array.from(svg.querySelectorAll<T>(`[data-mm="${name}"]`));
    const el = {
      figure: $<SVGGElement>('figure'),
      upper: $<SVGGElement>('upper'),
      head: $<SVGGElement>('head'),
      face: $<SVGGElement>('face'),
      back: $<SVGPathElement>('back'),
      shades: $<SVGGElement>('shades'),
      eyes: [$<SVGEllipseElement>('eye-l'), $<SVGEllipseElement>('eye-r')],
      mouth: $<SVGPathElement>('mouth'),
      arms: [$<SVGPathElement>('arm-l'), $<SVGPathElement>('arm-r')],
      sleeves: [$$<SVGPathElement>('sleeve-l'), $$<SVGPathElement>('sleeve-r')],
      legs: [$<SVGPathElement>('leg-l'), $<SVGPathElement>('leg-r')],
      shoes: [$<SVGCircleElement>('shoe-l'), $<SVGCircleElement>('shoe-r')],
      lower: $<SVGGElement>('lower'),
      skirt: $<SVGPathElement>('skirt'),
      band: $<SVGPathElement>('band'),
      edge: $<SVGPathElement>('edge'),
      mug: $<SVGGElement>('mug'),
      steam: $<SVGPathElement>('steam'),
      brush: $<SVGGElement>('brush'),
      trail: $<SVGPolylineElement>('trail'),
      book: $<SVGGElement>('book'),
      page: $<SVGPathElement>('page'),
      phones: $<SVGGElement>('phones'),
      pan: $<SVGGElement>('pan'),
      pancake: $<SVGEllipseElement>('pancake'),
      camera: $<SVGGElement>('camera'),
      flash: $<SVGGElement>('flash'),
      car: $<SVGGElement>('car'),
      wheels: $$<SVGGElement>('wheel'),
      notes: $$<SVGGElement>('note'),
      zs: $$<SVGTextElement>('z'),
      puffs: $$<SVGCircleElement>('puff'),
    };

    const now0 = performance.now();
    const s = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      d: 1,
      mode: 'pop' as Mode,
      activity: null as Activity,
      activityUntil: 0,
      activityAt: 0,
      nextActivityAt: now0 + 7000,
      perch: null as Perch | null,
      perches: [] as Perch[],
      perchesAt: 0,
      phase: 0,
      // Pop: 0..1 out, then 1..2 in, moving to `popTo` at the switch.
      pop: 1,
      popTo: null as { perch: Perch; x: number } | null,
      dressOnPop: false,
      /** The outfit a requested twirl changes into (null: just the next one). */
      outfitTo: null as number | null,
      landT: 0,
      spin: 0,
      walkTo: 0,
      driveTo: 0,
      driveFrom: 0,
      wheel: 0,
      knocked: false,
      // Hanging from the header line: swing angle and speed, hand-over-hand phase.
      swing: 0,
      swingV: 0,
      hangPhase: 0,
      /** When she last said she can hang from the header, while being dragged. */
      hangHintAt: -Infinity,
      // A somersault when she's thrown hard (radians, counting down to 0).
      flip: 0,
      leftAt: -Infinity,
      hop: null as { perch: Perch; x: number } | null,
      // Her size (smoothed toward the chosen one, so a resize grows or shrinks her).
      k: miniMeSizes[getMiniMeSize()].scale as number,
      // Put somewhere on purpose (thrown, dropped, walked there by keyboard): stay until then.
      placed: false,
      stayUntil: 0,
      // A trick asked for while she was busy, done once she's standing again.
      wantTrick: false,
      // Waving goodbye: when she pops out (0: not leaving).
      leaving: 0,
      linkEl: null as Element | null,
      linkAt: -Infinity,
      blinkAt: now0 + 2000,
      activeAt: now0,
      scrollAt: 0,
      pointer: { cx: -1, cy: -1, at: -Infinity, touch: false, handled: true, over: false },
      lastMove: { x: 0, y: 0, t: 0 },
      taps: [] as number[],
      grab: { id: -1, x: 0, y: 0, at: 0, moved: false, held: false, px: 0, py: 0, vx: 0, vy: 0 },
      trail: [] as Pt[],
      tipIndex: 0,
      pushIndex: 0,
      pageTalked: '',
      // A line to say once she has arrived (after the pop).
      // `until`: she waits that long for a spot where the bubble covers nothing, then skips it.
      pending: null as { text: string; at: number; until: number } | null,
      firstArrival: true,
      // Smoothed pose.
      p: {
        hr: { x: 8.2, y: -15 },
        hl: { x: -8.2, y: -15 },
        kneeR: { x: 2.6, y: -4.8 },
        kneeL: { x: -2.6, y: -4.8 },
        footR: { x: 2.8, y: 0 },
        footL: { x: -2.8, y: 0 },
        sit: 0,
        tilt: 0,
        bob: 0,
        lx: 0,
        ly: 0,
        shadesUp: 0,
        phones: 0,
        mug: 0,
        brush: 0,
        book: 0,
        pan: 0,
        camera: 0,
        car: 0,
        smile: 0,
        oh: 0,
        sleep: 0,
        hang: 0,
      },
    };

    // Brought back from hiding: she says so instead of the usual greeting.
    const returning = consumeJustShown();
    // Which outfit to start in: the one from earlier this visit, or a surprise.
    setOutfitIndex(storedOutfitIndex() ?? Math.floor(Math.random() * wardrobe.length));

    const say = (text?: string) => {
      const path = pathRef.current;
      let line = text;
      if (!line && s.activity && s.activity in miniMe.activities) {
        line = miniMe.activities[s.activity as Hobby];
      }
      if (!line && s.activity && s.activity in miniMe.moves) {
        line = miniMe.moves[s.activity as Move];
      }
      if (!line && s.pageTalked !== path && miniMe.pages[path]) {
        s.pageTalked = path;
        line = miniMe.pages[path];
      }
      if (!line) {
        line = miniMe.tips[s.tipIndex % miniMe.tips.length];
        s.tipIndex += 1;
      }
      setBubble({ text: line, id: performance.now() });
    };
    const nextOutfit = (announce: boolean) => {
      setOutfitIndex(s.outfitTo ?? getOutfitIndex() + 1);
      s.outfitTo = null;
      if (announce) say(wardrobe[getOutfitIndex()].line);
    };

    /** The bubble sits beside her head, not above it: above is where the line of text before
     *  her perch sits. Her right if it fits on screen, else her left. */
    const besideHer = (width: number) => {
      const gap = 13 * s.k + 8;
      const right = s.x + gap + width <= scrollX + innerWidth - 8;
      return { right, x: right ? s.x + gap : Math.max(scrollX + 8, s.x - gap - width) };
    };
    /** Whether a bubble with this text would sit on something to read or press. She speaks up
     *  uninvited on arrival, so those lines wait for a clear spot. */
    const bubbleWouldCover = (text: string) => {
      const width = text.length * 6 + 22; // close enough before it's rendered
      const left = besideHer(width).x - scrollX;
      const top = s.y - HEIGHT * s.k - scrollY;
      for (const dy of [2, 14, 26]) {
        for (let i = 0; i <= 8; i++) {
          const under = document.elementFromPoint(left + (width * i) / 8, top + dy);
          if (under?.closest('a, button, h1, h2, h3, p, li, img')) return true;
        }
      }
      return false;
    };

    const viewBand = () => {
      const bottomInset = innerWidth < 640 ? 96 : 12;
      // The header's real bottom edge (it grows on some screens), so her head clears it.
      const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom;
      return {
        top: scrollY + Math.max(HEADER, headerBottom ?? 0) + HEIGHT * s.k + 6,
        bottom: scrollY + innerHeight - bottomInset,
      };
    };
    /** Landmarks first, in page order (the first is the page title), then every other surface. */
    const refreshPerches = (now: number) => {
      const marks = new Set(document.querySelectorAll(LANDMARKS));
      const out: Perch[] = [];
      for (const node of marks) {
        const p = measure(node, true);
        if (p) out.push(p);
      }
      let checked = 0;
      for (const node of document.querySelectorAll(SURFACES)) {
        if (marks.has(node) || layer.contains(node)) continue;
        const p = measure(node, false);
        if (p) out.push(p);
        if (++checked > 600) break;
      }
      s.perches = out;
      s.perchesAt = now;
    };
    const visiblePerch = (prefer?: number) => {
      const band = viewBand();
      const want = prefer ?? scrollY + innerHeight * 0.35;
      // On phones, home is the dock.
      const dock = s.perches.find((p) => p.fixed);
      if (dock && prefer === undefined) return dock;
      let best: Perch | null = null;
      for (const p of s.perches) {
        if (!p.landmark || p.fixed || p.y < band.top || p.y > band.bottom) continue;
        if (!best || Math.abs(p.y - want) < Math.abs(best.y - want)) best = p;
      }
      return best;
    };
    /** The perch just above a point on the page (where the reader is looking). */
    const perchAbove = (px: number, py: number) => {
      const band = viewBand();
      let best: Perch | null = null;
      for (const p of s.perches) {
        if (!p.landmark) continue;
        if (!p.fixed && (p.y < band.top || p.y > band.bottom)) continue;
        if (p.y > py + 12 || py - p.y > 260) continue;
        if (px < p.zoneL - 40 || px > p.zoneR + 40) continue;
        if (!best || p.y > best.y) best = p;
      }
      return best;
    };
    const spot = (p: Perch, x: number) =>
      clamp(x, p.left + 10, Math.max(p.left + 10, p.right - 10));
    const startPop = (perch: Perch, x: number) => {
      s.mode = 'pop';
      s.pop = s.perch ? 0 : 1;
      s.popTo = { perch, x: spot(perch, x) };
      s.activity = null;
    };
    const travel = (perch: Perch, x: number) => {
      const tx = spot(perch, x);
      if (s.mode !== 'idle' && s.mode !== 'walk') return;
      if (s.activity === 'drives' || s.activity === 'twirl') return;
      if (perch.el === s.perch?.el) {
        s.walkTo = tx;
        s.mode = Math.abs(tx - s.x) > 3 ? 'walk' : 'idle';
        s.activity = s.activity === 'sleep' || s.activity === 'reading' ? null : s.activity;
        return;
      }
      const dx = tx - s.x;
      const dy = perch.y - s.y;
      if (Math.abs(dx) > 520 || Math.abs(dy) > 320) return startPop(perch, tx);
      hop(perch, tx);
    };
    /** A hop: pick a flight time, then solve the launch velocity to land on the spot. */
    const hop = (perch: Perch, tx: number) => {
      const dx = tx - s.x;
      const dy = perch.y - s.y;
      const t = 0.42 + Math.hypot(dx, dy) / 1600;
      s.vx = dx / t;
      s.vy = (dy - 0.5 * GRAVITY * t * t) / t;
      s.d = Math.sign(dx) || s.d;
      s.hop = { perch, x: tx };
      s.mode = 'air';
      s.activity = null;
    };
    const land = (perch: Perch, x: number) => {
      dip(perch.el, clamp(s.vy / 260, 0.8, 3.5));
      s.perch = perch;
      s.x = x;
      s.y = perch.y;
      s.hop = null;
      s.vx = 0;
      s.vy = 0;
      s.landT = 0.18;
      s.mode = 'idle';
      if (s.knocked) {
        s.knocked = false;
        say(miniMe.pushed[s.pushIndex % miniMe.pushed.length]);
        s.pushIndex += 1;
      } else if (s.placed) {
        // Put here on purpose: she stays, and now and then says what she thinks of it.
        s.stayUntil = performance.now() + STAY;
        if (!perch.landmark && Math.random() < 0.5) {
          say(miniMe.landed[Math.floor(Math.random() * miniMe.landed.length)]);
        }
      }
      s.placed = false;
    };
    /** The page's line: its own, or its section's (`/work/...` uses `/work`). */
    const pageLine = (path: string) => {
      let best = '';
      for (const key of Object.keys(miniMe.pages)) {
        const match = key === '/' ? path === '/' : path === key || path.startsWith(key + '/');
        if (match && key.length > best.length) best = key;
      }
      return best ? miniMe.pages[best] : null;
    };
    /** The middle of the dock's current tab, in page coordinates. */
    const activeTab = () => {
      const tab = document.querySelector('[data-mini-dock] a[aria-current="page"]');
      if (!tab) return null;
      const r = tab.getBoundingClientRect();
      return r.left + r.width / 2 + scrollX;
    };
    /** Along the same perch: a walk for short trips, a hop for long ones. */
    const moveAlong = (perch: Perch, x: number) => {
      const tx = spot(perch, x);
      s.activity = null;
      s.spin = 0;
      if (Math.abs(tx - s.x) > 90) {
        hop(perch, tx);
      } else {
        s.walkTo = tx;
        s.mode = Math.abs(tx - s.x) > 3 ? 'walk' : 'idle';
      }
    };
    // The header's bottom border, which she can hang from (it's sticky, so it scrolls with her).
    let header: Element | null = null;
    const lineY = () => {
      if (!header?.isConnected) header = document.querySelector('.site-header');
      return header ? header.getBoundingClientRect().bottom + scrollY : null;
    };
    const startHang = (line: number) => {
      s.mode = 'hang';
      s.y = line + GRIP * s.k;
      s.walkTo = s.x;
      s.swingV = clamp(s.vx * 0.006 - s.vy * 0.0015 * s.d, -4, 4);
      s.vx = 0;
      s.vy = 0;
      s.flip = 0;
      s.hop = null;
      s.perch = null;
      s.knocked = false;
      s.activity = null;
      s.spin = 0;
      s.activeAt = performance.now();
      say(miniMe.hang.grab[s.pushIndex % miniMe.hang.grab.length]);
      s.pushIndex += 1;
    };
    const letGo = () => {
      s.mode = 'air';
      s.hop = null;
      s.vx = clamp(s.swingV * 40, -160, 160);
      s.vy = 0;
      s.swing = 0;
      s.swingV = 0;
    };
    const wake = (now: number) => {
      s.activeAt = now;
      if (s.activity === 'sleep') {
        s.activity = null;
        s.nextActivityAt = now + 9000;
      }
    };
    const startActivity = (now: number, trick = false) => {
      const perch = s.perch;
      // The car needs room to drive.
      const roomy = perch ? perch.right - perch.left > 90 : false;
      const hobbyChoices = HOBBY_ACTIVITIES.filter((a) => a !== 'drives' || roomy);
      // Mostly hobbies; now and then a dance or a stretch. A trick is any of them, but not
      // the one she's already doing.
      const choices: Activity[] = trick
        ? [...MOVES, ...hobbyChoices].filter((a) => a !== s.activity)
        : Math.random() < 0.4 || !hobbyChoices.length
          ? MOVES
          : hobbyChoices;
      const pick = choices[Math.floor(Math.random() * choices.length)];
      s.activity = pick;
      s.activityAt = now;
      const lasts: Partial<Record<NonNullable<Activity>, number>> = {
        stretch: 2600,
        dance: 5200,
        yoga: 6000,
        squats: 5000,
        jacks: 4400,
      };
      s.activityUntil = now + (lasts[pick as NonNullable<Activity>] ?? 7000 + Math.random() * 5000);
      if (pick === 'drives' && perch) {
        s.driveFrom = s.x;
        const far = s.x - perch.left > perch.right - s.x ? perch.left + 16 : perch.right - 16;
        s.driveTo = far;
      }
    };
    /** A trick on request (press and hold, T, ⌘K): a random move or hobby, named out loud. */
    const doTrick = (now: number) => {
      wake(now);
      if (s.leaving) return;
      if (s.mode === 'hang') {
        s.swingV += 4;
        say(miniMe.hang.grab[s.pushIndex % miniMe.hang.grab.length]);
        s.pushIndex += 1;
        return;
      }
      if (s.mode !== 'idle' && s.mode !== 'walk') {
        s.wantTrick = true;
        return;
      }
      s.mode = 'idle';
      s.spin = 0;
      startActivity(now, true);
      say();
    };
    /** Wave goodbye, pop out, then hide (until ⌘K or the terminal brings her back). */
    const leave = () => {
      if (s.leaving) return;
      const now = performance.now();
      s.pending = null;
      s.hop = null;
      say(miniMe.hide.bye);
      if (s.mode === 'idle' || s.mode === 'walk') {
        s.mode = 'idle';
        s.activity = 'wave';
        s.activityAt = now;
        s.activityUntil = now + 1000;
        s.leaving = now + 900;
      } else {
        s.leaving = now;
      }
    };
    leaveRef.current = leave;

    // Draw: pose targets from the current mode/activity, smoothed, then written to the SVG.
    const draw = (now: number, dt: number) => {
      const t = now / 1000;
      const p = s.p;
      const o = wardrobe[getOutfitIndex()];
      const act = s.mode === 'idle' ? s.activity : null;
      const walking = s.mode === 'walk';
      const flying = s.mode === 'air';
      const held = s.mode === 'drag';
      const hanging = s.mode === 'hang';
      const driving = act === 'drives';
      const since = (now - s.activityAt) / 1000;
      const sitting = act === 'reading' || act === 'sleep' || driving;

      // Hands (in upper-body space), legs, and the rest.
      let hr: Pt = { x: 8.2, y: -15 };
      let hl: Pt = { x: -8.2, y: -15 };
      const breath = Math.sin(t * 2) * 0.35;
      hr.y += breath;
      hl.y += breath;
      let tilt = 0;
      let bob = 0;
      let lookX = 0;
      let lookY = 0;
      let flipH = 0;
      let flash = 0;
      let cameraUp = 0;
      // Whole-body lift (cheer hops, startle jump, dance bounce, jumping jacks).
      let lift = 0;
      // Squat depth and jumping-jack spread, 0..1.
      const squat = act === 'squats' ? (1 - Math.cos(since * Math.PI * 2 * 0.75)) / 2 : 0;
      const jack = act === 'jacks' ? (1 - Math.cos(since * Math.PI * 3.2)) / 2 : 0;
      if (hanging) {
        // Hand over hand: each hand grips while the body passes under it, then reaches ahead.
        const moving = Math.abs(s.walkTo - s.x) > 4;
        const hand = (offset: number, side: 1 | -1): Pt => {
          if (!moving) return { x: side * 8, y: -45 };
          const c = (((s.hangPhase + offset) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          const gripping = c < Math.PI;
          const k = gripping ? c / Math.PI : (c - Math.PI) / Math.PI;
          // Each hand stays on its own side, clear of her face.
          const rel = (gripping ? 1 - 2 * k : -1 + 2 * k) * (REACH / 2) * 0.7 * s.d;
          return { x: side * 7 + rel, y: -45 + (gripping ? 0 : Math.sin(k * Math.PI) * 3.5) };
        };
        hr = hand(0, 1);
        hl = hand(Math.PI, -1);
        lookX = moving ? s.d * 0.7 : 0;
      } else if (walking) {
        const sw = Math.sin(s.phase);
        hr = { x: 9.4 + sw * 1.2, y: -15.5 + sw * 1.5 };
        hl = { x: -9.4 + sw * 1.2, y: -15.5 - sw * 1.5 };
        bob = -Math.abs(Math.cos(s.phase)) * 1.1;
        lookX = s.d * 0.9;
      } else if (flying || held) {
        const w = held || s.knocked ? Math.sin(t * 15) * 1.6 : 0;
        hr = { x: 11.5 + w, y: -36 };
        hl = { x: -11.5 + w, y: -36 };
      } else if (act === 'cheer') {
        // Arms up, three little hops.
        const w = Math.sin(t * 18) * 1.2;
        hr = { x: 12.5 + w, y: -36 };
        hl = { x: -12.5 - w, y: -36 };
        lift = -Math.abs(Math.sin(since * Math.PI * 3)) * 5 * (since < 1 ? 1 : 0);
      } else if (act === 'startle') {
        // A jump, arms out.
        hr = { x: 13, y: -27 };
        hl = { x: -13, y: -27 };
        lift = since < 0.45 ? -Math.sin((since / 0.45) * Math.PI) * 6 : 0;
      } else if (act === 'dance') {
        // Side to side on the beat, arms pumping in turn.
        const beat = t * Math.PI * 2.2;
        tilt = Math.sin(beat) * 0.12;
        lift = -Math.abs(Math.sin(beat)) * 1.8;
        hr = { x: 10.5, y: Math.sin(beat) > 0 ? -34 : -20 };
        hl = { x: -10.5, y: Math.sin(beat) > 0 ? -20 : -34 };
        lookX = Math.sin(beat) * 0.6;
      } else if (act === 'stretch') {
        // Up on her toes, arms high, then a yawn.
        const up = Math.sin(clamp(since / 2.4, 0, 1) * Math.PI);
        hr = { x: mix(8.2, 3.5, up), y: mix(-15, -36, up) };
        hl = { x: mix(-8.2, -3.5, up), y: mix(-15, -36, up) };
        lift = -up * 1.5;
        lookY = -0.6 * up;
      } else if (act === 'yoga') {
        // Tree pose: palms together at her chest, a gentle wobble to balance.
        hr = { x: 0.7, y: -23.5 };
        hl = { x: -0.7, y: -23.5 };
        tilt = Math.sin(t * 1.3) * 0.04;
        lookY = -0.1;
      } else if (act === 'squats') {
        // Down and up, arms out front for balance.
        hr = { x: 12, y: -25 + squat * 2 };
        hl = { x: -12, y: -25 + squat * 2 };
        lookY = 0.1;
      } else if (act === 'jacks') {
        // Arms and legs out with a little jump on every beat.
        // Arms sweep out to the sides and up in an arc (0 rad points straight out).
        const a = mix(1.25, -1.3, jack);
        hr = { x: SHOULDER.x + Math.cos(a) * 10.6, y: SHOULDER.y + Math.sin(a) * 10.6 };
        hl = { x: -hr.x, y: hr.y };
        lift = -Math.abs(Math.sin(since * Math.PI * 3.2)) * 2.6;
      } else if (act === 'wave') {
        hr = { x: 13.5 + Math.sin(t * 13) * 2.2, y: -34 };
      } else if (act === 'coffee') {
        const sip = Math.sin(t * 1.1) > 0.55;
        hr = sip ? { x: 2.8, y: -33 } : { x: 6.6, y: -18.5 };
        tilt = sip ? -0.06 : 0;
      } else if (act === 'music') {
        tilt = Math.sin(t * 6.2) * 0.1;
        bob = -Math.abs(Math.sin(t * 6.2)) * 0.8;
        hr = { x: 10, y: -31.5 + Math.sin(t * 12.4) * 0.6 };
      } else if (act === 'painting') {
        hr = { x: 12.5 + Math.sin(t * 2.4) * 2.4, y: -27.5 + Math.sin(t * 4.8) * 1.6 };
        lookX = 0.6;
        lookY = -0.2;
      } else if (act === 'reading') {
        hr = { x: 4.2, y: -20.5 };
        hl = { x: -4.2, y: -20.5 };
        tilt = 0.05;
        lookY = 0.7;
      } else if (act === 'sleep') {
        hr = { x: 3.4, y: -13 };
        hl = { x: -3.4, y: -13 };
        tilt = 0.22 + Math.sin(t * 0.9) * 0.05;
      } else if (act === 'cooking') {
        // A pancake flip every couple of seconds; the wrist kicks up to throw it.
        const k = (t % 2.6) / 0.7;
        flipH = k < 1 ? Math.sin(k * Math.PI) * 9 : 0;
        hr = { x: 9.6, y: k < 0.25 ? -21.5 : -19 };
        lookX = 0.5;
        lookY = k < 1 ? -0.6 : 0.3;
      } else if (act === 'travel') {
        // Camera at the chest, up to her eye, click (flash), back down.
        const k = t % 4;
        cameraUp = k > 1.4 && k < 3.2 ? 1 : 0;
        flash = k > 2.5 && k < 2.8 ? (k - 2.5) / 0.3 : 0;
        hr = cameraUp ? { x: 3.6, y: -37 } : { x: 3.4, y: -20 };
        hl = cameraUp ? { x: -3.6, y: -37 } : { x: -3.4, y: -20 };
      } else if (driving) {
        // Hands on the wheel, which is on the side she's driving toward.
        hr = s.d > 0 ? { x: 7, y: -22.5 } : { x: -3, y: -23 };
        hl = s.d > 0 ? { x: 3, y: -23 } : { x: -7, y: -22.5 };
        lookX = s.d * 0.8;
        bob = -Math.abs(Math.sin(t * 9)) * 0.4;
      }

      // Eyes follow the cursor unless she's busy with something.
      const ptr = s.pointer;
      if (!walking && !act && ptr.at > -Infinity) {
        const hx = ptr.cx + scrollX - s.x;
        const hy = ptr.cy + scrollY - (s.y - 38 * s.k);
        const len = Math.hypot(hx, hy) || 1;
        const reach = clamp(len / 80, 0.15, 1);
        lookX = (hx / len) * reach;
        lookY = (hy / len) * reach;
      }

      let legR: [Pt, Pt];
      let legL: [Pt, Pt];
      if (sitting) {
        legR = [
          { x: 7.4, y: -1.6 },
          { x: -1.8, y: -0.7 },
        ];
        legL = [
          { x: -7.4, y: -1.6 },
          { x: 1.8, y: -0.7 },
        ];
      } else if (walking) {
        const a = Math.sin(s.phase);
        const b = Math.sin(s.phase + Math.PI);
        const lift = (v: number) => -Math.max(0, v) * 2.4;
        legR = [
          { x: 2.8 + a * 1.1, y: -4.8 + lift(a) * 0.5 },
          { x: 2.8 + a * 2.2, y: lift(a) },
        ];
        legL = [
          { x: -2.8 + b * 1.1, y: -4.8 + lift(b) * 0.5 },
          { x: -2.8 + b * 2.2, y: lift(b) },
        ];
      } else if (act === 'yoga') {
        // Standing on her right leg, left foot pressed to the inside of the right knee.
        legR = [
          { x: 0.9, y: -4.8 },
          { x: 0.7, y: 0 },
        ];
        legL = [
          { x: -6.2, y: -6.4 },
          { x: 0.2, y: -4.6 },
        ];
      } else if (act === 'squats') {
        // Knees bend out over planted feet while her hips drop (via `sit`).
        legR = [
          { x: 2.6 + squat * 2.6, y: -4.8 + squat * 0.6 },
          { x: 3, y: 0 },
        ];
        legL = [
          { x: -2.6 - squat * 2.6, y: -4.8 + squat * 0.6 },
          { x: -3, y: 0 },
        ];
      } else if (act === 'jacks') {
        legR = [
          { x: mix(2.6, 4.6, jack), y: -4.8 },
          { x: mix(2.8, 6.4, jack), y: 0 },
        ];
        legL = [
          { x: mix(-2.6, -4.6, jack), y: -4.8 },
          { x: mix(-2.8, -6.4, jack), y: 0 },
        ];
      } else if (hanging) {
        // Dangling, kicking a little as she goes.
        const moving = Math.abs(s.walkTo - s.x) > 4;
        const kick = moving ? Math.sin(s.hangPhase) * 1.4 : Math.sin(t * 2.2) * 0.4;
        legR = [
          { x: 2.2, y: -4.6 },
          { x: 2 + kick, y: 0.6 },
        ];
        legL = [
          { x: -2.2, y: -4.6 },
          { x: -2 - kick, y: 0.6 },
        ];
      } else if (flying || held) {
        const k = held || s.knocked ? Math.sin(t * 11) * 1.5 : 0;
        legR = [
          { x: 4.2, y: -5.5 + k },
          { x: 3.4, y: -2 - k },
        ];
        legL = [
          { x: -4.2, y: -5.5 - k },
          { x: -3.4, y: -2 + k },
        ];
      } else {
        legR = [
          { x: 2.6, y: -4.8 },
          { x: 2.8, y: 0 },
        ];
        legL = [
          { x: -2.6, y: -4.8 },
          { x: -2.8, y: 0 },
        ];
      }

      const fast = walking || held || hanging ? 30 : act === 'dance' || act === 'jacks' ? 22 : 11;
      const ap = (from: Pt, to: Pt, r = fast) => {
        from.x = approach(from.x, to.x, r, dt);
        from.y = approach(from.y, to.y, r, dt);
      };
      ap(p.hr, hr, act === 'cooking' ? 22 : fast);
      ap(p.hl, hl);
      ap(p.kneeR, legR[0]);
      ap(p.kneeL, legL[0]);
      ap(p.footR, legR[1]);
      ap(p.footL, legL[1]);
      p.sit = act === 'squats' ? squat * 0.55 : approach(p.sit, sitting ? 1 : 0, 8, dt);
      p.tilt = approach(p.tilt, tilt, 10, dt);
      p.bob = approach(p.bob, bob, 20, dt);
      p.lx = approach(p.lx, lookX, 10, dt);
      p.ly = approach(p.ly, lookY, 10, dt);
      p.shadesUp = approach(p.shadesUp, act === 'reading' && o.glasses === 'sun' ? 1 : 0, 8, dt);
      p.phones = approach(p.phones, act === 'music' ? 1 : 0, 10, dt);
      p.mug = approach(p.mug, act === 'coffee' ? 1 : 0, 10, dt);
      p.brush = approach(p.brush, act === 'painting' ? 1 : 0, 10, dt);
      p.book = approach(p.book, act === 'reading' ? 1 : 0, 10, dt);
      p.pan = approach(p.pan, act === 'cooking' ? 1 : 0, 10, dt);
      p.camera = approach(p.camera, act === 'travel' ? 1 : 0, 10, dt);
      p.car = approach(p.car, driving ? 1 : 0, 9, dt);
      p.sleep = approach(p.sleep, act === 'sleep' ? 1 : 0, 3, dt);
      const happy =
        act === 'wave' ||
        act === 'cheer' ||
        act === 'dance' ||
        act === 'jacks' ||
        act === 'yoga' ||
        hanging ||
        s.landT > 0 ||
        driving;
      p.smile = approach(p.smile, happy ? 1 : 0, 8, dt);
      p.oh = approach(p.oh, held || s.knocked || act === 'startle' ? 1 : 0, 14, dt);
      // Reaching overhead to hang: shoulders lift and arms stretch.
      p.hang = approach(p.hang, hanging ? 1 : 0, 14, dt);

      // Upper body sinks when she sits; everything above the hips moves with it.
      const lower = p.sit * SIT_DROP - p.bob;
      el.upper.setAttribute('transform', `translate(0 ${f(lower)})`);
      el.head.setAttribute(
        'transform',
        `rotate(${f(p.tilt * 57.3)} 0 -31) translate(${f(p.lx * 0.8)} ${f(p.ly * 0.4)})`
      );
      el.face.setAttribute('transform', `translate(${f(p.lx * 1.7)} ${f(p.ly * 1.1)})`);

      // Arms, solved in upper-body space, then sleeves over them; the hands' props follow.
      const R = arm(1, p.hr, 1 + 0.45 * p.hang, 5 * p.hang);
      const L = arm(-1, p.hl, 1 + 0.45 * p.hang, 5 * p.hang);
      [L, R].forEach((a, i) => {
        const fromTee = o.top === 'tee';
        el.arms[i].setAttribute(
          'd',
          pathOf(fromTee ? [a.s, a.elbow, a.hand] : [a.top, a.s, a.elbow, a.hand])
        );
        const cover =
          o.sleeves === 'short'
            ? [a.top, a.s, lerp(a.s, a.elbow, 0.45)]
            : o.sleeves === 'elbow'
              ? [a.top, a.s, a.elbow]
              : o.sleeves === 'long'
                ? [a.top, a.s, a.elbow, lerp(a.elbow, a.hand, 0.82)]
                : null;
        el.sleeves[i].forEach((sleeve) => sleeve.setAttribute('d', cover ? pathOf(cover) : ''));
      });
      el.mug.setAttribute('transform', `translate(${f(R.hand.x)} ${f(R.hand.y)})`);
      el.mug.setAttribute('opacity', f(p.mug));
      el.steam.setAttribute('opacity', f(p.mug * (0.5 + 0.5 * Math.sin(t * 3))));
      el.brush.setAttribute('transform', `translate(${f(R.hand.x)} ${f(R.hand.y)})`);
      el.brush.setAttribute('opacity', f(p.brush));
      el.book.setAttribute('opacity', f(p.book));
      const turnT = t % 4;
      const flip = turnT < 0.5 ? Math.cos((turnT / 0.5) * Math.PI) : 1;
      el.page.setAttribute('transform', `scale(${f(flip)} 1)`);
      el.phones.setAttribute('opacity', f(p.phones));
      el.pan.setAttribute('transform', `translate(${f(R.hand.x)} ${f(R.hand.y)})`);
      el.pan.setAttribute('opacity', f(p.pan));
      const k = (t % 2.6) / 0.7;
      el.pancake.setAttribute('cy', f(-1.9 - flipH));
      el.pancake.setAttribute('ry', f(k < 1 ? 0.15 + 0.5 * Math.abs(Math.cos(k * Math.PI)) : 0.65));
      const cam = lerp(R.hand, L.hand, 0.5);
      el.camera.setAttribute(
        'transform',
        `translate(${f(cam.x)} ${f(cam.y + (cameraUp ? -1.2 : 0.5))})`
      );
      el.camera.setAttribute('opacity', f(p.camera));
      el.flash.setAttribute(
        'transform',
        `translate(${f(cam.x + 1.6)} ${f(cam.y - 3)}) scale(${f(0.4 + flash * 1.4)})`
      );
      el.flash.setAttribute('opacity', f(flash > 0 ? (1 - flash) * p.camera : 0));

      if (p.brush > 0.5) {
        s.trail.push({ x: R.hand.x + 3.5, y: R.hand.y - 4.6 });
        if (s.trail.length > 26) s.trail.shift();
      } else if (s.trail.length) {
        s.trail.shift();
      }
      el.trail.setAttribute('points', s.trail.map((q) => `${f(q.x)},${f(q.y)}`).join(' '));

      // Legs, then the skirt over them: it pools around her when she sits, sways as she walks.
      const leg = (side: 1 | -1, knee: Pt, foot: Pt) => {
        const hip = { x: HIP.x * side, y: HIP.y + p.sit * SIT_DROP };
        return `M${f(hip.x)} ${f(hip.y)}Q${f(knee.x)} ${f(knee.y)} ${f(foot.x)} ${f(foot.y)}`;
      };
      el.legs[1].setAttribute('d', leg(1, p.kneeR, p.footR));
      el.legs[0].setAttribute('d', leg(-1, p.kneeL, p.footL));
      [p.footL, p.footR].forEach((foot, i) => {
        el.shoes[i].setAttribute('cx', f(foot.x));
        el.shoes[i].setAttribute('cy', f(foot.y));
      });
      const sk = o.skirt;
      const waistY = WAIST.y + lower;
      const hemY = mix(sk.hem, Math.min(-0.4, sk.hem + 8.5), p.sit);
      const flare = mix(sk.flare * 0.82, Math.max(sk.flare * 0.82, 9), p.sit);
      const long = sk.hem > -5;
      const sway =
        (walking ? Math.sin(s.phase) * (long ? 0.9 : 0.4) : 0) +
        (held || flying ? Math.sin(t * 9) * 0.8 : 0) +
        (hanging ? -s.swingV * 0.5 : 0);
      const curve = hemY + 1.5;
      el.skirt.setAttribute(
        'd',
        `M${f(-WAIST.x)} ${f(waistY)}L${f(WAIST.x)} ${f(waistY)}L${f(flare + sway)} ${f(hemY)}Q${f(sway)} ${f(curve)} ${f(-flare + sway)} ${f(hemY)}Z`
      );
      if (sk.band) {
        const bandY = hemY - sk.band.height;
        const at = (bandY - waistY) / (hemY - waistY);
        const bx = mix(WAIST.x, flare, at);
        const bsway = sway * at;
        el.band.setAttribute(
          'd',
          `M${f(-bx + bsway)} ${f(bandY)}L${f(bx + bsway)} ${f(bandY)}L${f(flare + sway)} ${f(hemY)}Q${f(sway)} ${f(curve)} ${f(-flare + sway)} ${f(hemY)}Z`
        );
        el.edge.setAttribute('d', `M${f(-bx + bsway)} ${f(bandY)}L${f(bx + bsway)} ${f(bandY)}`);
      } else {
        el.band.setAttribute('d', '');
        el.edge.setAttribute('d', '');
      }
      // In the car, the car hides her legs and skirt.
      el.lower.setAttribute('opacity', f(1 - p.car));

      // The car: drives her along the heading, wheels turning with the distance.
      el.car.setAttribute('opacity', f(p.car));
      el.car.setAttribute('transform', `scale(${s.d} 1)`);
      el.wheels.forEach((w) => {
        const cx = Number(w.dataset.x);
        w.setAttribute('transform', `rotate(${f(s.wheel * 57.3)} ${cx} -2.8)`);
      });

      // Face: glasses on (sunglasses push up to read), blinking eyes, smile / "oh".
      el.shades.setAttribute(
        'transform',
        `translate(0 ${f(-38.3 - p.shadesUp * 7)}) scale(${f(1 - p.shadesUp * 0.15)}) translate(0 38.3)`
      );
      const blink = now > s.blinkAt && now < s.blinkAt + 140;
      const yawn = act === 'stretch' && since > 0.9 && since < 2;
      const closed = blink || p.sleep > 0.5 || cameraUp > 0 || yawn;
      el.eyes.forEach((eye) => eye.setAttribute('ry', closed ? '0.15' : '0.95'));
      const my = -33.6;
      el.mouth.setAttribute(
        'd',
        yawn
          ? `M-1 ${my}a1 1.3 0 1 0 2 0a1 1.3 0 1 0 -2 0`
          : p.oh > 0.5
            ? `M-0.8 ${my}a0.8 0.95 0 1 0 1.6 0a0.8 0.95 0 1 0 -1.6 0`
            : `M-1.7 ${f(my - 0.2)}Q0 ${f(my + 0.4 + p.smile * 1.2)} 1.7 ${f(my - 0.2)}`
      );

      el.notes.forEach((note, i) => {
        const q = (t * 0.6 + i / el.notes.length) % 1;
        note.setAttribute('transform', `translate(${f(10 + q * 6 + i * 2)} ${f(-40 - q * 14)})`);
        note.setAttribute('opacity', f(Math.sin(q * Math.PI) * p.phones));
      });
      el.zs.forEach((z, i) => {
        const q = (t * 0.4 + i / el.zs.length) % 1;
        z.setAttribute('x', f(8 + q * 8));
        z.setAttribute('y', f(-42 - q * 14));
        z.setAttribute('opacity', f(Math.sin(q * Math.PI) * p.sleep));
      });

      // Twirl: squash horizontally through the turn; past 90° she shows her back.
      const turn = Math.cos(s.spin);
      el.face.style.display = turn < 0 ? 'none' : '';
      el.back.style.display = turn < 0 ? '' : 'none';

      // Pop (appear/disappear), landing squash, and a tumble when knocked over.
      let scale = 1;
      if (s.mode === 'pop') {
        const q = s.pop - 1;
        scale =
          s.pop < 1 ? 1 - s.pop : Math.sin(q * Math.PI * 0.5) * (1 + 0.25 * Math.sin(q * Math.PI));
      }
      const squash = s.landT > 0 ? Math.sin((s.landT / 0.18) * Math.PI) * 0.14 : 0;
      const tumble = s.knocked ? clamp(s.vx / 8, -28, 28) : 0;
      // Hanging, she swings about her hands; a hard throw gets a somersault about her middle.
      const swingDeg = hanging ? s.swing * 57.3 : 0;
      el.figure.setAttribute(
        'transform',
        `translate(${f(s.x)} ${f(s.y + lift * s.k)}) scale(${f(s.k)}) rotate(${f(swingDeg)} 0 ${-GRIP}) rotate(${f(tumble - s.flip * 57.3 * s.d)} 0 -24) scale(${f(scale * (1 + squash * 0.6) * (Math.abs(turn) < 0.08 ? 0.08 : turn))} ${f(scale * (1 - squash))})`
      );
      el.puffs.forEach((c, i) => {
        const q = s.mode === 'pop' && s.pop > 1 ? s.pop - 1 : 1;
        const a = (i / el.puffs.length) * Math.PI * 2 + 0.4;
        c.setAttribute('cx', f(s.x + Math.cos(a) * (8 + q * 12) * s.k));
        c.setAttribute('cy', f(s.y + (-20 + Math.sin(a) * (8 + q * 10)) * s.k));
        c.setAttribute('r', f(2.4 * (1 - q) * s.k));
      });

      // Hanging from the header, or dragged up to it, she goes in front of it.
      layer.style.zIndex = held || hanging ? '60' : '';
      // The header's bottom line only shows once the page scrolls. Show it while she's on or
      // near it, so there's a visible bar to hang from.
      document
        .querySelector('.site-header')
        ?.toggleAttribute(
          'data-mini-bar',
          hanging || (held && (lineY() ?? -Infinity) > s.y - (HEIGHT + 60) * s.k)
        );

      // Hit box and speech bubble follow her.
      const size = s.k;
      box.style.width = `${f(26 * size)}px`;
      box.style.height = `${f(HEIGHT * size)}px`;
      box.style.transform = `translate(${f(s.x - 13 * size)}px, ${f(s.y + (lower * 0.8 - HEIGHT) * size)}px)`;
      box.style.display = scale < 0.3 ? 'none' : '';
      const b = bubbleRef.current;
      if (b) {
        const w = b.offsetWidth;
        // Under the header there's no room above her, so the bubble goes below.
        const line = held || hanging ? lineY() : null;
        const below = hanging || (line !== null && s.y - (HEIGHT + 30) * size < line);
        b.toggleAttribute('data-below', below);
        if (below) {
          b.removeAttribute('data-side');
          const bx = clamp(s.x - w / 2, scrollX + 8, scrollX + innerWidth - w - 8);
          b.style.transform = `translate(${f(bx)}px, ${f(s.y + 10)}px)`;
          b.style.setProperty('--tail', `${f(clamp(s.x - bx, 12, w - 12))}px`);
        } else {
          const { right, x: bx } = besideHer(w);
          b.setAttribute('data-side', right ? 'right' : 'left');
          b.style.transform = `translate(${f(bx)}px, ${f(s.y + (lower - HEIGHT) * size)}px)`;
        }
      }
    };

    const update = (now: number, dt: number) => {
      if (now - s.perchesAt > 600) refreshPerches(now);
      s.k = approach(s.k, miniMeSizes[getMiniMeSize()].scale, 9, dt);
      // Leaving: once the wave is done, pop out.
      if (s.leaving && now >= s.leaving && s.mode !== 'pop') {
        s.mode = 'pop';
        s.pop = 0;
        s.popTo = null;
        s.activity = null;
      }
      // Pressed and held (not dragged): a trick.
      const g = s.grab;
      if (g.id !== -1 && !g.moved && !g.held && now - g.at > HOLD) {
        g.held = true;
        doTrick(now);
      }
      if (s.wantTrick && s.mode === 'idle' && s.activity !== 'twirl') {
        s.wantTrick = false;
        doTrick(now);
      }
      // A requested twirl got cut short (knocked, dragged, new page): still change.
      if (s.outfitTo !== null && s.activity !== 'twirl') nextOutfit(true);
      if (now > s.blinkAt + 140) s.blinkAt = now + 2200 + Math.random() * 3000;
      s.landT = Math.max(0, s.landT - dt);
      s.flip = s.mode === 'air' ? Math.max(0, s.flip - dt * 13) : 0;
      if (s.pending && now >= s.pending.at) {
        if (!bubbleWouldCover(s.pending.text)) {
          say(s.pending.text);
          s.pending = null;
        } else if (now < s.pending.until) {
          s.pending.at = now + 250;
        } else {
          s.pending = null;
        }
      }

      // The theme changed: a startled jump and a line about the lights.
      const flipped = themeRef.current.flipped;
      if (flipped !== null) {
        themeRef.current.flipped = null;
        say(flipped ? miniMe.reactions.dark : miniMe.reactions.light);
        if (s.mode === 'idle') {
          s.activity = 'startle';
          s.activityAt = now;
          s.activityUntil = now + 900;
        } else if (s.mode === 'hang') {
          s.swingV += 2.5;
        }
      }

      // A new page: pop in at the bottom-right corner of the screen, in a new outfit. Phones
      // use the dock (over the page's tab) instead, since it fills the bottom of the screen.
      // Either way she starts clear of the page's text, and hops onto it from there.
      if (arriveRef.current) {
        refreshPerches(now);
        const dock = s.perches.find((p) => p.fixed);
        const floor = !dock && floorEl ? measure(floorEl, false, false) : null;
        const target = dock ?? floor;
        const path = pathRef.current;
        const line = pageLine(path);
        const standing = s.mode === 'idle' || s.mode === 'walk';
        const corner = (p: Perch) => p.right - 40;
        if (target && s.perch?.el === target.el && standing) {
          // Already there: no pop, just head over to the new page's spot and say so.
          arriveRef.current = false;
          moveAlong(target, dock ? (activeTab() ?? s.x) : corner(target));
          if (line) s.pending = { text: line, at: now + 150, until: now + 6000 };
          s.pageTalked = path;
          s.firstArrival = false;
        } else if (target) {
          arriveRef.current = false;
          startPop(target, dock ? (activeTab() ?? corner(target)) : corner(target));
          s.dressOnPop = !s.firstArrival;
          s.nextActivityAt = now + 8000;
          if (line && !s.firstArrival) {
            s.pending = { text: line, at: now + 520, until: now + 6000 };
            s.pageTalked = path;
          }
          if (s.firstArrival) {
            let greeted = false;
            try {
              greeted = sessionStorage.getItem('mini-me-greeted') === '1';
              sessionStorage.setItem('mini-me-greeted', '1');
            } catch {
              // Storage blocked: greet every visit rather than never.
            }
            const hello = `${timeOfDayLine()} ${miniMe.greeting}`;
            s.pending = {
              text: returning ? miniMe.show.hello : greeted && line ? line : hello,
              at: now + 600,
              until: now + 8000,
            };
            s.pageTalked = path;
          }
          s.firstArrival = false;
        }
      }

      // Keep standing on her perch as the layout shifts (expanding rows, fonts, resizes).
      if (s.perch && (s.mode === 'idle' || s.mode === 'walk')) {
        const node = s.perch.el;
        const fresh = node.isConnected ? measure(node, s.perch.landmark, false) : null;
        if (fresh) {
          s.perch = fresh;
          s.y = fresh.y;
          s.x = spot(fresh, s.x);
        } else if (!s.perch.landmark && node.isConnected && node.closest('[hidden]') === null) {
          // The card or row under her closed or vanished: she drops onto whatever is below.
          s.perch = null;
          s.mode = 'air';
          s.hop = null;
          s.vx = 0;
          s.vy = 0;
          s.activity = null;
          s.y += 4;
        } else {
          s.perch = null;
          arriveRef.current = true;
        }
      }

      switch (s.mode) {
        case 'pop': {
          s.pop += dt / (s.pop < 1 ? 0.14 : 0.32);
          if (s.leaving && s.pop >= 1) {
            s.pop = 1;
            s.leaving = 0;
            setMiniMeHidden(true);
            showToast(miniMe.hide.toast);
            break;
          }
          if (s.pop >= 1 && s.popTo) {
            s.perch = s.popTo.perch;
            s.x = s.popTo.x;
            s.y = s.perch.y;
            s.popTo = null;
            s.pop = Math.max(s.pop, 1);
            // The puff hides a costume change.
            if (s.dressOnPop) {
              s.dressOnPop = false;
              nextOutfit(false);
            }
          }
          if (s.pop >= 2) {
            s.pop = 2;
            s.mode = 'idle';
          }
          break;
        }
        case 'walk': {
          const togo = s.walkTo - s.x;
          s.d = Math.sign(togo) || s.d;
          const step = Math.min(Math.abs(togo), Math.min(80, 15 + Math.abs(togo) * 3) * dt);
          s.x += s.d * step;
          s.phase += step * 0.32;
          if (Math.abs(togo) < 0.5) s.mode = 'idle';
          break;
        }
        case 'hang': {
          const line = lineY();
          if (line === null) {
            letGo();
            break;
          }
          s.y = line + GRIP * s.k;
          // Follow the cursor along the line, hand over hand.
          const ptr = s.pointer;
          if (ptr.at > -Infinity) {
            s.walkTo = clamp(ptr.cx + scrollX, scrollX + 14, scrollX + innerWidth - 14);
          }
          s.walkTo = clamp(s.walkTo, scrollX + 14, scrollX + innerWidth - 14);
          const togo = s.walkTo - s.x;
          let target = 0;
          if (Math.abs(togo) > 4) {
            s.d = Math.sign(togo);
            const step = Math.min(Math.abs(togo) - 4, Math.min(380, 40 + Math.abs(togo) * 3) * dt);
            s.x += s.d * step;
            s.hangPhase += (step / REACH) * Math.PI;
            // Her legs trail behind, with a little swing on every reach.
            target = -s.d * 0.1 + Math.sin(s.hangPhase) * 0.05;
          }
          // A damped pendulum about her hands.
          s.swingV += (-(s.swing - target) * 30 - s.swingV * 1.8) * dt;
          s.swing = clamp(s.swing + s.swingV * dt, -0.9, 0.9);
          if (now - s.activeAt > HANG_TIRED) {
            say(miniMe.hang.tired);
            letGo();
          }
          break;
        }
        case 'air': {
          s.vy += GRAVITY * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.x = clamp(s.x, scrollX + 16, scrollX + innerWidth - 16);
          const hop = s.hop;
          // Thrown up to the header: she grabs its bottom line and hangs.
          const line = hop ? null : lineY();
          if (line !== null && s.vy < 0 && s.y - GRIP * s.k <= line) {
            startHang(line);
            break;
          }
          if (hop && s.vy > 0 && s.y >= hop.perch.y) {
            land(hop.perch, hop.x);
          } else if (!hop && s.vy > 0) {
            // Dropped or knocked: land on whatever perch she falls onto.
            let under: Perch | null = null;
            for (const perch of s.perches) {
              // The dock is fixed: measure it now, since the page may have scrolled.
              const p = perch.fixed ? (measure(perch.el) ?? perch) : perch;
              if (s.x < p.left - 6 || s.x > p.right + 6) continue;
              if (p.y < s.y - s.vy * dt - 1 || p.y > s.y) continue;
              // The first surface she falls onto: the highest one crossed this frame.
              if (!under || p.y < under.y) under = p;
            }
            // Nothing below her on screen: the bottom of the screen is her floor, and she stays.
            const floor = !under && floorEl ? measure(floorEl, false, false) : null;
            if (floor && s.y >= floor.y) under = floor;
            if (under) {
              land(under, spot(under, s.x));
            } else if (s.y > scrollY + innerHeight + 40) {
              s.knocked = false;
              s.placed = false;
              s.mode = 'idle';
              const back = visiblePerch();
              if (back) startPop(back, back.left + 30);
            }
          }
          break;
        }
        case 'drag': {
          s.x = s.pointer.cx + scrollX;
          s.y = s.pointer.cy + scrollY + 42 * s.k;
          // Dragged close to the header line: tell them she can hang from it.
          const line = lineY();
          if (line !== null && now - s.hangHintAt > 6000 && canReachLine(s.y - GRIP * s.k, line)) {
            s.hangHintAt = now;
            say(miniMe.hang.hint);
          }
          break;
        }
        case 'idle': {
          if (s.activity === 'twirl') {
            const before = s.spin;
            s.spin += dt * 14;
            // Facing away at the half turn: that's when the outfit changes.
            if (before < Math.PI && s.spin >= Math.PI) nextOutfit(true);
            if (s.spin >= Math.PI * 4) {
              s.spin = 0;
              s.activity = null;
              s.landT = 0.18;
            }
          } else if (s.activity === 'drives') {
            const togo = s.driveTo - s.x;
            s.d = Math.sign(togo) || s.d;
            const step = Math.min(Math.abs(togo), 70 * dt) * (s.p.car > 0.8 ? 1 : 0);
            s.x += s.d * step;
            s.wheel += (step * s.d) / 2.8;
            if (Math.abs(togo) < 0.5) {
              if (now > s.activityUntil) {
                s.activity = null;
                s.nextActivityAt = now + 6000 + Math.random() * 6000;
              } else {
                [s.driveTo, s.driveFrom] = [s.driveFrom, s.driveTo];
              }
            }
          } else if (s.activity && now > s.activityUntil && s.activity !== 'sleep') {
            s.activity = null;
            s.nextActivityAt = now + 6000 + Math.random() * 6000;
          } else if (!s.activity && now > s.nextActivityAt) {
            startActivity(now);
          }
          if (now - s.activeAt > SLEEP_AFTER && !s.activity) s.activity = 'sleep';
          break;
        }
      }

      // Follow the reader: when she has scrolled out of view, pop onto a heading in view.
      if (
        (s.mode === 'idle' || s.mode === 'walk') &&
        now - s.scrollAt > 650 &&
        s.perch &&
        !s.perch.fixed
      ) {
        const band = viewBand();
        if (s.y < band.top || s.y > band.bottom) {
          const next = visiblePerch();
          if (next && next.el !== s.perch.el) startPop(next, next.left + 30);
        }
      }

      // Go where the reader is: the cursor rests, or a tap on a touch screen.
      const ptr = s.pointer;
      if (!ptr.handled && (ptr.touch || now - ptr.at > 800) && !ptr.over && now > s.stayUntil) {
        ptr.handled = true;
        const px = ptr.cx + scrollX;
        const py = ptr.cy + scrollY;
        const target = perchAbove(px, py);
        if (target && (target.el !== s.perch?.el || Math.abs(spot(target, px) - s.x) > 36)) {
          travel(target, px - Math.sign(px - s.x) * 16);
        }
      }

      draw(now, dt);
    };

    const readyLayer = () => layer.style.setProperty('opacity', '1');
    const resize = (by: number) => {
      const name = setMiniMeSize(getMiniMeSize() + by);
      say(miniMe.sizes[name]);
    };
    /** Hovering a social link or the resume: she says what's behind it (now and then). */
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const link = (e.target as Element | null)?.closest?.('a[href]') ?? null;
      if (link === s.linkEl) return;
      s.linkEl = link;
      const now = performance.now();
      if (!link || s.leaving || now - s.linkAt < 4000) return;
      if (s.mode !== 'idle' && s.mode !== 'walk' && s.mode !== 'hang') return;
      if (s.activity === 'sleep' || s.activity === 'twirl') return;
      const href = link.getAttribute('href') ?? '';
      const comment = miniMe.links.find((l) => href.startsWith(l.match));
      if (!comment) return;
      s.linkAt = now;
      say(comment.line);
    };
    window.addEventListener('pointerover', onOver, { passive: true });
    const stopHide = handleHideRequests(() => leaveRef.current());

    if (reduceMotion) {
      // Still: stand on the page title, keep up with layout, and talk when tapped.
      const place = () => {
        refreshPerches(performance.now());
        const first = s.perches[0];
        if (!first) return;
        s.perch = first;
        s.mode = 'idle';
        s.x = spot(first, first.left + 40);
        s.y = first.y;
        draw(performance.now(), 1);
        readyLayer();
      };
      // Still, but she still talks, resizes, and can be sent away (no wave, no pop).
      s.k = miniMeSizes[getMiniMeSize()].scale;
      const onTap = () => say();
      const onStillKey = (e: KeyboardEvent) => {
        if (e.target !== hit) return;
        if (e.key === '+' || e.key === '=') resize(1);
        else if (e.key === '-' || e.key === '_') resize(-1);
        else if (e.key === 'Enter' || e.key === ' ') say();
        else return;
        e.preventDefault();
        s.k = miniMeSizes[getMiniMeSize()].scale;
        draw(performance.now(), 1);
      };
      redrawRef.current = () => draw(performance.now(), 1);
      hit.addEventListener('click', onTap);
      hit.addEventListener('keydown', onStillKey);
      leaveRef.current = () => {
        setMiniMeHidden(true);
        showToast(miniMe.hide.toast);
      };
      const stopTricks = handleTrickRequests(() => {
        const lines = [...Object.values(miniMe.moves), ...Object.values(miniMe.activities)];
        say(lines[Math.floor(Math.random() * lines.length)]);
      });
      const stopRequests = handleOutfitRequests((index) => {
        setOutfitIndex(index);
        draw(performance.now(), 1);
        say(wardrobe[index].line);
      });
      const ro = new ResizeObserver(place);
      ro.observe(document.body);
      const timer = window.setInterval(() => {
        const scale = miniMeSizes[getMiniMeSize()].scale;
        if (arriveRef.current || scale !== s.k) {
          arriveRef.current = false;
          s.k = scale;
          place();
        }
      }, 200);
      place();
      return () => {
        redrawRef.current = null;
        stopRequests();
        stopTricks();
        stopHide();
        ro.disconnect();
        window.clearInterval(timer);
        window.removeEventListener('pointerover', onOver);
        hit.removeEventListener('click', onTap);
        hit.removeEventListener('keydown', onStillKey);
      };
    }

    // Input.
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const now = performance.now();
      // A fast swipe through her knocks her over (and maybe off the end of the heading).
      const last = s.lastMove;
      const gap = Math.max(1, now - last.t);
      const vx = ((e.clientX - last.x) / gap) * 1000;
      const speed = Math.hypot(e.clientX - last.x, e.clientY - last.y) / gap;
      s.lastMove = { x: e.clientX, y: e.clientY, t: now };
      const px = e.clientX + scrollX;
      const py = e.clientY + scrollY;
      const through = Math.abs(px - s.x) < 12 * s.k && py < s.y + 2 && py > s.y - HEIGHT * s.k + 4;
      if (through && speed > 0.9 && gap < 60 && s.mode === 'hang') {
        s.swingV += clamp(vx * 0.003, -5, 5);
      } else if (through && speed > 0.9 && gap < 60 && (s.mode === 'idle' || s.mode === 'walk')) {
        s.mode = 'air';
        s.hop = null;
        s.knocked = true;
        s.activity = null;
        s.spin = 0;
        s.vx = clamp(vx * 0.22, -240, 240);
        s.vy = -300;
        s.d = Math.sign(vx) || s.d;
      }
      // Resting on her doesn't send her anywhere; resting anywhere else in the page does.
      const over = e.target === hit;
      // Back after a while away: she waves hello.
      if (s.leftAt > -Infinity && now - s.leftAt > 5000 && s.mode === 'idle' && !s.activity) {
        say(miniMe.reactions.back);
        s.activity = 'wave';
        s.activityUntil = now + 1400;
      }
      s.leftAt = -Infinity;
      s.pointer = { cx: e.clientX, cy: e.clientY, at: now, touch: false, handled: false, over };
      wake(now);
    };
    const onDown = (e: PointerEvent) => {
      const now = performance.now();
      wake(now);
      if (e.pointerType !== 'touch') return;
      const over = (e.target as Element | null)?.closest?.('a, button, input, dialog') != null;
      s.pointer = { cx: e.clientX, cy: e.clientY, at: now, touch: true, handled: over, over };
    };
    const onScroll = () => {
      s.scrollAt = performance.now();
    };
    const onLeave = () => {
      s.leftAt = performance.now();
      s.pointer = { ...s.pointer, at: -Infinity, handled: true };
    };
    const onGrab = (e: PointerEvent) => {
      if (s.mode === 'pop' || s.mode === 'air' || s.leaving) return;
      e.stopPropagation();
      hit.setPointerCapture(e.pointerId);
      s.grab = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        at: performance.now(),
        moved: false,
        held: false,
        px: e.clientX,
        py: e.clientY,
        vx: 0,
        vy: 0,
      };
      lastGrabMove = performance.now();
    };
    let lastGrabMove = 0;
    const onGrabMove = (e: PointerEvent) => {
      const g = s.grab;
      if (e.pointerId !== g.id) return;
      const now = performance.now();
      const gap = Math.max(1, now - lastGrabMove);
      // Smoothed, so the throw is the flick's speed rather than the last jittery event's.
      g.vx = mix(g.vx, ((e.clientX - g.px) / gap) * 1000, 0.6);
      g.vy = mix(g.vy, ((e.clientY - g.py) / gap) * 1000, 0.6);
      g.px = e.clientX;
      g.py = e.clientY;
      lastGrabMove = now;
      s.pointer = { ...s.pointer, cx: e.clientX, cy: e.clientY, at: now, handled: true };
      if (!g.moved && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 5) {
        g.moved = true;
        s.mode = 'drag';
        s.activity = null;
        s.spin = 0;
        box.dataset.dragging = '';
      }
    };
    const onRelease = (e: PointerEvent) => {
      const g = s.grab;
      if (e.pointerId !== g.id) return;
      g.id = -1;
      delete box.dataset.dragging;
      const now = performance.now();
      wake(now);
      // Held for a trick: letting go is not a tap.
      if (g.held && !g.moved) return;
      if (g.moved) {
        // Let go near the header line: grab it. Otherwise she's thrown with the flick.
        const line = lineY();
        if (line !== null && canReachLine(s.y - GRIP * s.k, line)) {
          s.vx = 0;
          s.vy = 0;
          startHang(line);
          return;
        }
        const fresh = now - lastGrabMove < 90;
        // Set down gently with her feet just past a surface's top edge (your finger is on
        // her body, so her feet hang below it): she steps up onto it instead of falling past.
        if (!fresh || Math.hypot(g.vx, g.vy) < 400) {
          let onto: Perch | null = null;
          for (const p of s.perches) {
            if (p.fixed || s.x < p.left - 6 || s.x > p.right + 6) continue;
            if (p.y > s.y || s.y - p.y > 28 * s.k) continue;
            if (!onto || p.y > onto.y) onto = p;
          }
          if (onto) {
            s.placed = true;
            s.vy = 0;
            land(onto, spot(onto, s.x));
            return;
          }
        }
        s.mode = 'air';
        s.hop = null;
        s.placed = true;
        s.vx = fresh ? clamp(g.vx * 0.3, -300, 300) : 0;
        s.vy = (fresh ? clamp(g.vy * 0.45, -1300, 300) : 0) - 60;
        // A hard throw gets a somersault.
        s.flip = s.vy < -650 ? Math.PI * 2 : 0;
        return;
      }
      // A tap while hanging: she lets go.
      if (s.mode === 'hang') {
        letGo();
        return;
      }
      // On touch screens the × shows for a few seconds after a tap.
      if (e.pointerType === 'touch') {
        box.dataset.touched = '';
        window.clearTimeout(touchedTimer);
        touchedTimer = window.setTimeout(() => delete box.dataset.touched, 3500);
      }
      tap(now);
    };
    let touchedTimer = 0;
    const tap = (now: number) => {
      s.taps = [...s.taps.filter((at) => now - at < 600), now];
      // Only on her feet: mid-hop, a twirl would leave her standing on nothing.
      if (s.taps.length >= 3 && (s.mode === 'idle' || s.mode === 'walk')) {
        s.taps = [];
        s.mode = 'idle';
        s.activity = 'twirl';
        s.spin = 0;
        return;
      }
      if (s.activity === 'sleep') return;
      say();
      if (!s.activity) {
        s.activity = 'wave';
        s.activityUntil = now + 1400;
      }
    };

    /** The nearest surface in a direction from her (for the arrow keys). */
    const nearest = (test: (p: Perch) => boolean, score: (p: Perch) => number) => {
      let best: Perch | null = null;
      for (const p of s.perches) {
        if (p.el === s.perch?.el || !test(p)) continue;
        if (!best || score(p) < score(best)) best = p;
      }
      return best;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.target !== hit) return;
      const now = performance.now();
      const standing = s.mode === 'idle' || s.mode === 'walk';
      const key = e.key;
      wake(now);
      if (key === 'Enter' || key === ' ') {
        if (s.mode === 'hang') letGo();
        else tap(now);
      } else if (key === 't' || key === 'T') {
        doTrick(now);
      } else if (key === '+' || key === '=') {
        resize(1);
      } else if (key === '-' || key === '_') {
        resize(-1);
      } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
        const dir = key === 'ArrowLeft' ? -1 : 1;
        if (s.mode === 'hang') {
          s.pointer = { ...s.pointer, at: -Infinity, handled: true };
          s.walkTo = s.x + dir * 48;
        } else if (standing && s.perch) {
          const edge = dir < 0 ? s.perch.left + 10 : s.perch.right - 10;
          s.stayUntil = now + STAY;
          if (Math.abs(s.x - edge) > 2) {
            // Walk along what she's on, a step at a time.
            moveAlong(s.perch, s.x + dir * 48);
          } else {
            // At the end: hop to the next surface over, if there's one close by.
            const v = viewBand();
            const next = nearest(
              (p) =>
                !p.fixed &&
                p.y > v.top &&
                p.y < v.bottom &&
                Math.abs(p.y - s.y) < 160 &&
                (dir < 0 ? p.right < s.x : p.left > s.x),
              (p) => Math.abs(dir < 0 ? s.x - p.right : p.left - s.x) + Math.abs(p.y - s.y)
            );
            if (next) {
              s.placed = true;
              hop(next, dir < 0 ? next.right - 10 : next.left + 10);
            }
          }
        }
      } else if (key === 'ArrowUp' && standing) {
        // Up onto the surface above her, or up to the header line to hang.
        const v = viewBand();
        const above = nearest(
          (p) =>
            !p.fixed &&
            p.y < s.y - 8 &&
            p.y > Math.max(v.top, s.y - 240) &&
            s.x > p.left - 60 &&
            s.x < p.right + 60,
          (p) => s.y - p.y
        );
        const line = lineY();
        if (above) {
          s.placed = true;
          hop(above, spot(above, s.x));
        } else if (line !== null && s.y - line < 260 && !s.perch?.fixed) {
          s.mode = 'air';
          s.hop = null;
          s.activity = null;
          s.vx = 0;
          s.vy = -Math.sqrt(2 * GRAVITY * (s.y - GRIP * s.k - line + 12));
        } else if (s.perch) {
          hop(s.perch, s.x);
        }
      } else if (key === 'ArrowDown') {
        if (s.mode === 'hang') {
          letGo();
        } else if (standing && s.perch && !s.perch.fixed) {
          // Step off: she falls onto whatever is below.
          s.mode = 'air';
          s.hop = null;
          s.activity = null;
          s.placed = true;
          s.vx = 0;
          s.vy = 60;
          s.y += 4;
        }
      } else {
        return;
      }
      e.preventDefault();
    };

    // Asked from elsewhere (⌘K, the terminal): twirl into it if she's standing, else just change.
    const stopRequests = handleOutfitRequests((index) => {
      const now = performance.now();
      wake(now);
      if (s.mode === 'idle' || s.mode === 'walk') {
        s.mode = 'idle';
        s.activity = 'twirl';
        s.spin = 0;
        s.outfitTo = index;
      } else {
        setOutfitIndex(index);
        say(wardrobe[index].line);
      }
    });

    // Something was copied (any successful toast): she cheers.
    const stopToasts = onToastShown((kind) => {
      const now = performance.now();
      if (kind !== 'success') return;
      if (s.mode === 'hang') {
        s.swingV += 2;
      } else if (s.mode === 'idle' && s.activity !== 'twirl') {
        s.activity = 'cheer';
        s.activityAt = now;
        s.activityUntil = now + 1100;
      }
    });

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    hit.addEventListener('pointerdown', onGrab);
    hit.addEventListener('pointermove', onGrabMove);
    hit.addEventListener('pointerup', onRelease);
    hit.addEventListener('pointercancel', onRelease);
    hit.addEventListener('keydown', onKey);
    const stopTricks = handleTrickRequests(() => doTrick(performance.now()));

    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(now, dt);
      raf = requestAnimationFrame(frame);
    };
    const sync = () => {
      if (document.visibilityState === 'visible' && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (document.visibilityState !== 'visible' && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    document.addEventListener('visibilitychange', sync);
    sync();
    readyLayer();

    return () => {
      stopRequests();
      stopToasts();
      stopTricks();
      stopHide();
      window.clearTimeout(touchedTimer);
      window.removeEventListener('pointerover', onOver);
      hit.removeEventListener('keydown', onKey);
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('scroll', onScroll);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      hit.removeEventListener('pointerdown', onGrab);
      hit.removeEventListener('pointermove', onGrabMove);
      hit.removeEventListener('pointerup', onRelease);
      hit.removeEventListener('pointercancel', onRelease);
      document.querySelector('.site-header')?.removeAttribute('data-mini-bar');
    };
  }, [reduceMotion, hidden]);

  if (hidden) return null;
  const line = 'var(--mini-line)';
  const sleeveWidth = outfit.sleeves === 'short' ? 3 : 2.4;
  return (
    <div
      ref={layerRef}
      className="pointer-events-none absolute top-0 left-0 z-40 opacity-0 print:hidden"
    >
      <svg aria-hidden ref={svgRef} className="absolute top-0 left-0 h-px w-px overflow-visible">
        <defs>
          {/* Fabric for her outfits */}
          <pattern id="mm-ribs" width={1.5} height={4} patternUnits="userSpaceOnUse">
            <rect width={1.5} height={4} fill="var(--mini-rust)" />
            <path d="M0.75 0V4" stroke="var(--mini-rust-dark)" strokeWidth={0.4} />
          </pattern>
          <pattern id="mm-print" width={5} height={5} patternUnits="userSpaceOnUse">
            <rect width={5} height={5} fill="var(--mini-print)" />
            <circle cx={1.2} cy={1.3} r={0.6} fill="var(--mini-print-pink)" />
            <circle cx={3.7} cy={3.4} r={0.5} fill="var(--mini-print-orange)" />
            <ellipse cx={3.6} cy={1} rx={0.6} ry={0.3} fill="var(--mini-print-green)" />
          </pattern>
          <pattern id="mm-floral" width={4} height={4} patternUnits="userSpaceOnUse">
            <rect width={4} height={4} fill="var(--mini-pink)" />
            <circle cx={1} cy={1} r={0.75} fill="var(--mini-print)" />
            <circle cx={3} cy={3} r={0.75} fill="var(--mini-print)" />
          </pattern>
          <pattern id="mm-paisley" width={4.5} height={4.5} patternUnits="userSpaceOnUse">
            <rect width={4.5} height={4.5} fill="var(--mini-black-dress)" />
            <ellipse cx={1.2} cy={1.3} rx={0.4} ry={0.65} fill="var(--mini-print)" />
            <circle cx={3.4} cy={3.4} r={0.35} fill="var(--mini-paisley-blue)" />
          </pattern>
        </defs>
        <g data-mm="figure">
          <g data-mm="lower">
            <g fill="none" stroke="var(--mini-skin)" strokeWidth={1.8} strokeLinecap="round">
              <path data-mm="leg-l" />
              <path data-mm="leg-r" />
            </g>
            <circle data-mm="shoe-l" r={1.3} fill={outfit.shoes} stroke={line} strokeWidth={0.4} />
            <circle data-mm="shoe-r" r={1.3} fill={outfit.shoes} stroke={line} strokeWidth={0.4} />
            <path
              data-mm="skirt"
              fill={outfit.skirt.fill}
              stroke={line}
              strokeWidth={0.8}
              strokeLinejoin="round"
            />
            <path data-mm="band" fill={outfit.skirt.band?.fill ?? 'none'} />
            <path
              data-mm="edge"
              fill="none"
              stroke={outfit.skirt.band?.edge ?? 'none'}
              strokeWidth={0.8}
            />
          </g>
          {/* Her little car, for long drives */}
          <g data-mm="car" opacity={0}>
            <path
              d="M-13 -4.6Q-13 -9.4 -9 -9.8L-4.6 -10.2L6.8 -10.2L11.4 -9.4Q13.6 -8.8 13.6 -5L13.6 -3.4L-13 -3.4Z"
              fill="var(--mini-car)"
              stroke={line}
              strokeWidth={0.8}
              strokeLinejoin="round"
            />
            <path d="M5.4 -10.2L7.6 -15" stroke={line} strokeWidth={0.8} strokeLinecap="round" />
            <ellipse
              cx={5.6}
              cy={-13.8}
              rx={0.7}
              ry={2}
              fill="none"
              stroke={line}
              strokeWidth={0.7}
            />
            <circle cx={12.4} cy={-6.6} r={0.8} fill="var(--mini-print-orange)" />
            {[-8.2, 8.2].map((x) => (
              <g key={x} data-mm="wheel" data-x={x}>
                <circle cx={x} cy={-2.8} r={2.8} fill={line} />
                <circle cx={x} cy={-2.8} r={1.1} fill="var(--mini-print)" />
                <path d={`M${x} -5.2V-0.4`} stroke="var(--mini-print)" strokeWidth={0.5} />
              </g>
            ))}
          </g>
          <g data-mm="upper">
            {/* Neck and shoulders under the top, then the top and its details (narrowed: SLIM) */}
            <g transform={`scale(${SLIM} 1)`}>
              <path d="M-6.4 -27.8Q0 -31.4 6.4 -27.8L6.4 -24L-6.4 -24Z" fill="var(--mini-skin)" />
              <path
                d={TOPS[outfit.top]}
                fill={outfit.topFill}
                stroke={line}
                strokeWidth={0.8}
                strokeLinejoin="round"
              />
              {outfit.details.includes('flower') ? (
                <>
                  <circle cx={2.9} cy={-25.4} r={1.05} fill="var(--mini-flower)" />
                  <circle cx={2.9} cy={-25.4} r={0.35} fill="var(--mini-tee)" />
                </>
              ) : null}
              {outfit.details.includes('buttons') ? (
                <g fill="var(--mini-pink-deep)">
                  <circle cx={0} cy={-26.4} r={0.4} />
                  <circle cx={0} cy={-24.2} r={0.4} />
                  <circle cx={0} cy={-22} r={0.4} />
                </g>
              ) : null}
              {outfit.details.includes('placket') ? (
                <g>
                  <path d="M0 -28.4V-18" stroke="var(--border-strong)" strokeWidth={0.5} />
                  <circle cx={0.8} cy={-26} r={0.3} fill="var(--mini-buckle)" />
                  <circle cx={0.8} cy={-23.4} r={0.3} fill="var(--mini-buckle)" />
                  <circle cx={0.8} cy={-20.8} r={0.3} fill="var(--mini-buckle)" />
                </g>
              ) : null}
              {outfit.details.includes('tassel') ? (
                <g>
                  <path d="M0.4 -28.2L1 -24.6" stroke="var(--mini-print)" strokeWidth={0.4} />
                  <path
                    d="M0.4 -24.8L1.6 -24.8L1.4 -22.6L0.6 -22.6Z"
                    fill="var(--mini-paisley-blue)"
                  />
                </g>
              ) : null}
              {outfit.belt ? (
                <g>
                  <rect
                    x={-6.4}
                    y={-19.4}
                    width={12.8}
                    height={1.8}
                    rx={0.4}
                    fill={outfit.belt.fill}
                    stroke={line}
                    strokeWidth={0.35}
                  />
                  {outfit.belt.buckle ? (
                    <circle
                      cx={0}
                      cy={-18.5}
                      r={1.3}
                      fill="none"
                      stroke={outfit.belt.buckle}
                      strokeWidth={0.6}
                    />
                  ) : null}
                </g>
              ) : null}
            </g>
            <g data-mm="head">
              <g transform="translate(0 -30) scale(0.9) translate(0 30)">
                {/* Hair (back), face, fringe */}
                <path
                  d="M-9.2 -40Q-10.8 -31 -9.6 -27.6Q-8.2 -26 -6.2 -27.4L6.2 -27.4Q8.2 -26 9.6 -27.6Q10.8 -31 9.2 -40A9.25 9.6 0 0 0 -9.2 -40Z"
                  fill="var(--mini-hair)"
                />
                <ellipse cx={0} cy={-38.4} rx={7.3} ry={7.9} fill="var(--mini-skin)" />
                <g data-mm="face">
                  <ellipse cx={-4.6} cy={-35.4} rx={1} ry={0.55} fill="var(--mini-blush)" />
                  <ellipse cx={4.6} cy={-35.4} rx={1} ry={0.55} fill="var(--mini-blush)" />
                  <ellipse data-mm="eye-l" cx={-3} cy={-38.2} rx={0.8} ry={0.95} fill={line} />
                  <ellipse data-mm="eye-r" cx={3} cy={-38.2} rx={0.8} ry={0.95} fill={line} />
                  <path
                    data-mm="mouth"
                    fill="none"
                    stroke={line}
                    strokeWidth={0.8}
                    strokeLinecap="round"
                  />
                </g>
                <path
                  d="M-8.7 -37.6Q-9.4 -47.6 0 -47.3Q9.4 -47.6 8.7 -37.6Q7.8 -42.8 3.2 -43.7Q0.6 -42.4 0 -44.8Q-0.6 -42.4 -3.2 -43.7Q-7.8 -42.8 -8.7 -37.6Z"
                  fill="var(--mini-hair)"
                />
                {/* Back of the head, shown mid-twirl */}
                <path
                  data-mm="back"
                  d="M-8.9 -38.4A8.9 9.2 0 1 1 8.9 -38.4Q8 -30.5 0 -30Q-8 -30.5 -8.9 -38.4Z"
                  fill="var(--mini-hair)"
                  style={{ display: 'none' }}
                />
                {/* Her round glasses: dark sunglasses (pushed up to read) or thin gold frames */}
                <g data-mm="shades">
                  {outfit.glasses === 'sun' ? (
                    <g>
                      <circle cx={-3.1} cy={-38.3} r={2.45} fill="var(--mini-shades)" />
                      <circle cx={3.1} cy={-38.3} r={2.45} fill="var(--mini-shades)" />
                      <path
                        d="M-0.8 -38.8Q0 -39.4 0.8 -38.8M-5.5 -38.6L-7.9 -39.4M5.5 -38.6L7.9 -39.4"
                        fill="none"
                        stroke="var(--mini-shades)"
                        strokeWidth={0.7}
                        strokeLinecap="round"
                      />
                      <circle cx={-3.9} cy={-39.2} r={0.55} fill="var(--mini-tee)" />
                      <circle cx={2.3} cy={-39.2} r={0.55} fill="var(--mini-tee)" />
                    </g>
                  ) : (
                    <g fill="none" stroke="var(--mini-gold)" strokeLinecap="round">
                      <circle cx={-3.1} cy={-38.3} r={2.45} strokeWidth={0.55} />
                      <circle cx={3.1} cy={-38.3} r={2.45} strokeWidth={0.55} />
                      <path
                        d="M-0.7 -38.8Q0 -39.4 0.7 -38.8M-5.5 -38.6L-7.9 -39.4M5.5 -38.6L7.9 -39.4"
                        strokeWidth={0.5}
                      />
                    </g>
                  )}
                </g>
                <g data-mm="phones" opacity={0}>
                  <path
                    d="M-8.9 -38A8.9 9.6 0 0 1 8.9 -38"
                    fill="none"
                    stroke="var(--mini-headphones)"
                    strokeWidth={1.6}
                  />
                  <rect
                    x={-10.6}
                    y={-40.4}
                    width={3}
                    height={5}
                    rx={1.4}
                    fill="var(--mini-headphones)"
                  />
                  <rect
                    x={7.6}
                    y={-40.4}
                    width={3}
                    height={5}
                    rx={1.4}
                    fill="var(--mini-headphones)"
                  />
                </g>
              </g>
            </g>
            {/* Arms, with sleeves (an outline stroke, then the fabric) over them */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path data-mm="arm-l" stroke="var(--mini-skin)" strokeWidth={1.6} />
              <path data-mm="arm-r" stroke="var(--mini-skin)" strokeWidth={1.6} />
              <path data-mm="sleeve-l" stroke={line} strokeWidth={sleeveWidth + 0.8} />
              <path data-mm="sleeve-r" stroke={line} strokeWidth={sleeveWidth + 0.8} />
              <path
                data-mm="sleeve-l"
                stroke={outfit.sleeveFill ?? 'none'}
                strokeWidth={sleeveWidth}
              />
              <path
                data-mm="sleeve-r"
                stroke={outfit.sleeveFill ?? 'none'}
                strokeWidth={sleeveWidth}
              />
            </g>
            <g data-mm="book" opacity={0}>
              <path
                d="M-5.6 -23.5L0 -22.4L5.6 -23.5L5.6 -17.6L0 -16.6L-5.6 -17.6Z"
                fill="var(--mini-book)"
                stroke={line}
                strokeWidth={0.7}
                strokeLinejoin="round"
              />
              <path
                d="M-4.8 -22.8L0 -21.8L4.8 -22.8L4.8 -18.2L0 -17.3L-4.8 -18.2Z"
                fill="var(--mini-tee)"
              />
              <path
                data-mm="page"
                d="M0 -21.8L4.8 -22.8L4.8 -18.2L0 -17.3Z"
                fill="var(--mini-tee)"
                stroke={line}
                strokeWidth={0.35}
              />
              <path d="M0 -21.8L0 -17.3" stroke={line} strokeWidth={0.5} />
            </g>
            <g data-mm="mug" opacity={0}>
              <path
                d="M-1.9 -3.2L1.9 -3.2L1.6 0.9L-1.6 0.9Z"
                fill="var(--mini-mug)"
                stroke={line}
                strokeWidth={0.5}
                strokeLinejoin="round"
              />
              <path
                d="M1.9 -2.3Q3.4 -2 3.2 -0.8Q3 0.2 1.7 0"
                fill="none"
                stroke={line}
                strokeWidth={0.6}
              />
              <path
                data-mm="steam"
                d="M-0.6 -4.4Q-1.4 -5.6 -0.6 -6.6Q0.2 -7.6 -0.6 -8.6M1 -4.6Q0.3 -5.6 1 -6.4"
                fill="none"
                stroke="var(--subtle)"
                strokeWidth={0.5}
                strokeLinecap="round"
              />
            </g>
            <g data-mm="brush" opacity={0}>
              <path d="M0 0L3.2 -4.2" stroke={line} strokeWidth={0.9} strokeLinecap="round" />
              <circle cx={3.5} cy={-4.6} r={0.9} fill="var(--mini-paint)" />
            </g>
            <polyline
              data-mm="trail"
              fill="none"
              stroke="var(--mini-paint)"
              strokeWidth={1.1}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.85}
            />
            <g data-mm="pan" opacity={0}>
              <path d="M0 0L3 -0.8" stroke={line} strokeWidth={1} strokeLinecap="round" />
              <ellipse cx={6.2} cy={-1.2} rx={3.4} ry={1} fill="var(--mini-pan)" />
              <ellipse
                data-mm="pancake"
                cx={6.2}
                cy={-1.9}
                rx={2.2}
                ry={0.65}
                fill="var(--mini-pancake)"
              />
            </g>
            <g data-mm="camera" opacity={0}>
              <rect x={-3.4} y={-2.2} width={6.8} height={4.4} rx={0.9} fill="var(--mini-camera)" />
              <rect x={-2.4} y={-3.2} width={2} height={1.1} rx={0.3} fill="var(--mini-camera)" />
              <circle cx={0.4} cy={0} r={1.5} fill="var(--mini-print)" />
              <circle cx={0.4} cy={0} r={0.8} fill={line} />
            </g>
            <g
              data-mm="flash"
              opacity={0}
              stroke="var(--mini-print-orange)"
              strokeWidth={0.7}
              strokeLinecap="round"
            >
              <path d="M0 -3V-1.4M0 1.4V3M-3 0H-1.4M1.4 0H3M-2.1 -2.1L-1.1 -1.1M1.1 1.1L2.1 2.1M2.1 -2.1L1.1 -1.1M-1.1 1.1L-2.1 2.1" />
            </g>
            {[0, 1].map((i) => (
              <g key={i} data-mm="note" opacity={0} fill="var(--mini-headphones)">
                <ellipse cx={0} cy={0} rx={1.2} ry={0.9} />
                <path
                  d="M1.1 0L1.1 -4.2L3 -3.2"
                  fill="none"
                  stroke="var(--mini-headphones)"
                  strokeWidth={0.6}
                />
              </g>
            ))}
            {[0, 1, 2].map((i) => (
              <text
                key={i}
                data-mm="z"
                opacity={0}
                fill="var(--muted-fg)"
                fontSize={6}
                className="font-semibold"
              >
                z
              </text>
            ))}
          </g>
        </g>
        {[0, 1, 2, 3, 4].map((i) => (
          <circle
            key={i}
            data-mm="puff"
            r={0}
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth={1}
          />
        ))}
      </svg>

      {/* The bottom of the screen: where she lands when there's nothing else below her. */}
      <div
        data-mini-floor
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-2 h-3"
      />

      {/* She's a control: drag, tap, hold, or focus her and use the keys in her label. */}
      <div
        className="group/mini pointer-events-auto absolute top-0 left-0 h-[50px] w-[26px] touch-none select-none [-webkit-touch-callout:none]"
        onContextMenu={(e) => e.preventDefault()}
      >
        <div
          ref={hitRef}
          role="button"
          tabIndex={0}
          aria-label={miniMe.keyboardLabel}
          className="absolute inset-0 cursor-pointer rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ink)]"
        />
        {/* Beside the hit area, not in it: a button inside a button is lost to screen readers. */}
        <button
          type="button"
          aria-label={miniMe.hide.title}
          onClick={() => leaveRef.current()}
          className="group pointer-events-none absolute -top-2 -right-3 flex size-4 items-center justify-center rounded-full bg-[var(--foreground)] text-[var(--background)] opacity-0 transition-opacity group-focus-within/mini:pointer-events-auto group-focus-within/mini:opacity-100 group-hover/mini:pointer-events-auto group-hover/mini:opacity-100 group-data-[dragging]/mini:opacity-0! group-data-[touched]/mini:pointer-events-auto group-data-[touched]/mini:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-ink)] pointer-coarse:size-5"
        >
          <CloseIcon className="size-2.5" />
          <IconTooltip label={miniMe.hide.title} />
        </button>
      </div>

      {bubble ? (
        <div ref={bubbleRef} aria-hidden className="absolute top-0 left-0">
          <div
            key={bubble.id}
            className="mini-bubble relative rounded-xl border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 text-caption whitespace-nowrap text-[var(--foreground)] elevation-popover"
          >
            {bubble.text}
          </div>
        </div>
      ) : null}
    </div>
  );
}
