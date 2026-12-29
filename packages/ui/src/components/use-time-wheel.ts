"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type PointerEvent } from "react";

interface WheelOptions {
  min: number;
  max: number;
  value: number;
  cyclic: boolean;
  onChange: (value: number) => void;
}

interface Gesture {
  id: number;
  start: number;
  origin: number;
  last: number;
  timestamp: number;
  velocity: number;
  moved: boolean;
}

/** @param options - Bounds and controlled draft. @returns Pointer, wheel and keyboard controls for a bounded or cyclic time segment. */
export function useTimeWheel({ min, max, value: current, cyclic, onChange }: WheelOptions) {
  const viewport = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const animation = useRef<number | null>(null);
  const [offset, setOffset] = useState(0);
  const change = useRef(onChange);
  useLayoutEffect(() => { change.current = onChange; }, [onChange]);
  const size = max - min + 1;
  /** @param n - Fractional position. @returns A position within the permitted travel. */
  const limit = (n: number) => cyclic ? n : Math.max(min, Math.min(max, n));

  /** @param n - Row index. @returns Whether the wheel can display this row. */
  const visible = (n: number) => cyclic || (n >= min && n <= max);

  /** @param n - Row index. @returns A selectable index. */
  const wrap = (n: number) => cyclic ? min + ((n - min) % size + size) % size : limit(n);

  /** @returns The actual row height, including theme font scaling. */
  const height = () => (viewport.current?.clientHeight || 5) / 5;

  /** @param n - Fractional wheel position. @returns Updates the nearest value and residual scroll distance. */
  const position = (n: number) => {
    const nearest = Math.round(limit(n));
    change.current(wrap(nearest));
    setOffset(limit(n) - nearest);
  };

  /** @returns Cancels the pending glide on direct interaction. */
  const stop = () => {
    if (animation.current !== null) cancelAnimationFrame(animation.current);
    animation.current = null;
  };

  useLayoutEffect(() => stop, [min, max, cyclic]);
  useLayoutEffect(() => {
    if (viewport.current) viewport.current.scrollTop = (1 + offset) * height();
  });

  /** @param delta - Number of rows to move. @returns Selects a whole value immediately. */
  const step = (delta: number) => {
    stop();
    position(current + delta);
  };

  const onWheel = useEffectEvent((delta: number) => {
    if (gesture.current) return;
    input.current?.blur();
    step(delta);
  });

  useEffect(() => {
    const element = viewport.current;
    let distance = 0;
    let previous = 0;
    if (!element) return;
    /** @param event - Physical mouse or trackpad motion. @returns Captures scroll only inside the wheel. */
    const scroll = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY) return;
      event.preventDefault();
      if (event.timeStamp - previous > 160 || distance * event.deltaY < 0) distance = 0;
      previous = event.timeStamp;
      distance += event.deltaMode === 0 ? event.deltaY : Math.sign(event.deltaY) * height();
      if (Math.abs(distance) >= height() / 2) {
        onWheel(Math.sign(distance));
        distance = 0;
      }
    };
    element.addEventListener("wheel", scroll, { passive: false });
    return () => element.removeEventListener("wheel", scroll);
  }, []);

  /** @param event - Initial contact. @returns Captures the pointer so dragging can continue beyond the picker. */
  const begin = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || gesture.current) return;
    event.preventDefault();
    stop();
    const active = event.currentTarget.ownerDocument.activeElement;
    if (active instanceof HTMLInputElement) active.blur();
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = { id: event.pointerId, start: event.clientY, origin: current + offset,
      last: event.clientY, timestamp: event.timeStamp, velocity: 0, moved: false };
  };

  /** @param event - Captured drag. @returns Tracks the pointer continuously and samples release velocity. */
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    const distance = drag.start - event.clientY;
    if (!drag.moved && Math.abs(distance) < 4) return;
    drag.moved = true;
    const elapsed = Math.max(1, event.timeStamp - drag.timestamp);
    drag.velocity = (drag.last - event.clientY) / elapsed;
    drag.last = event.clientY;
    drag.timestamp = event.timeStamp;
    position(drag.origin + distance / height());
  };

  /** @param event - Pointer release or cancellation. @returns Snaps to a row, or opens typing on a center tap. */
  const finish = (event: PointerEvent<HTMLDivElement>) => {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    if (event.type !== "pointerup") {
      position(drag.origin);
      return;
    }
    if (!drag.moved) {
      const box = event.currentTarget.getBoundingClientRect();
      const delta = Math.floor((event.clientY - box.top) / height()) - 2;
      if (delta && visible(current + delta)) step(delta);
      else if (!delta) { input.current?.focus(); input.current?.select(); }
      return;
    }
    const from = limit(drag.origin + (drag.start - drag.last) / height());
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const velocity = event.timeStamp - drag.timestamp < 65 ? drag.velocity : 0;
    const glide = !reduced && Math.abs(velocity) > 0.65 ? Math.max(-8, Math.min(8, velocity * 2)) : 0;
    const to = limit(Math.round(from + glide));
    if (reduced || from === to) return position(to);
    const started = performance.now();
    const duration = 110 + Math.abs(glide) * 30;
    /** @param now - Animation frame clock. @returns Advances a decelerating glide to the nearest row. */
    const tick = (now: number) => {
      const progress = Math.min(1, Math.max(0, now - started) / duration);
      position(to + (from - to) * (1 - progress) ** 3);
      animation.current = progress < 1 ? requestAnimationFrame(tick) : null;
    };
    animation.current = requestAnimationFrame(tick);
  };

  return { viewport, input, current, visible, wrap, step, stop, begin, move, finish };
}
