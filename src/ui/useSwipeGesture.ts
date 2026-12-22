import { useEffect, useRef, useState } from 'react';

export interface CrossDeviceSwipeOptions {
  onSwipe: (delta: 1 | -1) => void;
  canSwipePrev?: boolean;
  canSwipeNext?: boolean;
  maxDrag?: number;
  ignoreSelector?: string;
}

/**
 * Cross-device horizontal swipe/drag hook supporting:
 * 1. Touchscreens (iOS Safari, Android Chrome, tablets) with non-passive touchmove scroll lock
 * 2. Desktop mouse, pen/stylus, and synthetic pointer events
 * 3. Laptop trackpad two-finger horizontal wheel gestures with inertia cooldown
 */
export function useCrossDeviceSwipe(
  el: HTMLElement | null,
  {
    onSwipe,
    canSwipePrev = true,
    canSwipeNext = true,
    maxDrag = 124,
    ignoreSelector = 'button, a, input, textarea, select, summary, [contenteditable]',
  }: CrossDeviceSwipeOptions,
) {
  const [dragX, setDragX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);

  const optsRef = useRef({ onSwipe, canSwipePrev, canSwipeNext, maxDrag, ignoreSelector });
  useEffect(() => {
    optsRef.current = { onSwipe, canSwipePrev, canSwipeNext, maxDrag, ignoreSelector };
  }, [onSwipe, canSwipePrev, canSwipeNext, maxDrag, ignoreSelector]);

  useEffect(() => {
    if (!el) return;

    type GestureState = {
      id: number;
      mode: 'touch' | 'pointer';
      pointerType: string;
      x: number;
      y: number;
      lastX: number;
      t: number;
      locked: 'x' | 'y' | null;
    };

    let gesture: GestureState | null = null;
    let recentTouchUntil = 0;
    let suppressClickUntil = 0;
    let wheelAccum = 0;
    let wheelLastAt = 0;
    let wheelCooldownUntil = 0;

    const shouldIgnore = (target: EventTarget | null) =>
      target instanceof HTMLElement && Boolean(target.closest(optsRef.current.ignoreSelector));

    const computeVisualX = (dx: number) => {
      const { canSwipePrev: prevOk, canSwipeNext: nextOk, maxDrag: limit } = optsRef.current;
      const blocked = (dx > 0 && !prevOk) || (dx < 0 && !nextOk);
      return blocked ? Math.max(-44, Math.min(44, dx * 0.22)) : Math.max(-limit, Math.min(limit, dx * 0.72));
    };

    const finishGesture = (g: GestureState, endX: number, cancelled: boolean) => {
      const dx = endX - g.x;
      const dt = Math.max(1, performance.now() - g.t);
      setIsSwiping(false);
      setDragX(0);
      if (g.locked === 'x') {
        if (Math.abs(dx) > 10) suppressClickUntil = performance.now() + 300;
        const passed = cancelled
          ? Math.abs(dx) >= 44
          : Math.abs(dx) >= 38 || (Math.abs(dx) >= 20 && Math.abs(dx) / dt >= 0.26);
        if (passed) {
          if (dx < 0 && optsRef.current.canSwipeNext) optsRef.current.onSwipe(1);
          else if (dx > 0 && optsRef.current.canSwipePrev) optsRef.current.onSwipe(-1);
        }
      }
    };

    const onDragStart = (e: DragEvent) => e.preventDefault();
    const onClickCapture = (e: MouseEvent) => {
      if (performance.now() < suppressClickUntil) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    // 1. Native Touch Events
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      if (shouldIgnore(e.target)) return;
      const t0 = e.touches[0];
      recentTouchUntil = performance.now() + 550;
      gesture = {
        id: t0.identifier,
        mode: 'touch',
        pointerType: 'touch',
        x: t0.clientX,
        y: t0.clientY,
        lastX: t0.clientX,
        t: performance.now(),
        locked: null,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!gesture || gesture.mode !== 'touch') return;
      if (e.touches.length > 1) {
        gesture = null;
        setIsSwiping(false);
        setDragX(0);
        return;
      }
      const t0 = Array.from(e.touches).find((item) => item.identifier === gesture!.id);
      if (!t0) return;
      const dx = t0.clientX - gesture.x;
      const dy = t0.clientY - gesture.y;
      gesture.lastX = t0.clientX;
      if (!gesture.locked) {
        if (Math.hypot(dx, dy) < 8) return;
        gesture.locked = Math.abs(dx) > Math.abs(dy) * 1.05 ? 'x' : 'y';
        if (gesture.locked === 'x') setIsSwiping(true);
      }
      if (gesture.locked === 'x') {
        e.preventDefault();
        setDragX(computeVisualX(dx));
      }
    };

    const makeTouchEnd = (cancelled: boolean) => (e: TouchEvent) => {
      if (!gesture || gesture.mode !== 'touch') return;
      const t0 = Array.from(e.changedTouches).find((item) => item.identifier === gesture!.id);
      if (!t0 && !cancelled) return;
      const g = gesture;
      gesture = null;
      recentTouchUntil = performance.now() + 500;
      finishGesture(g, t0 ? t0.clientX : g.lastX, cancelled);
    };
    const onTouchEnd = makeTouchEnd(false);
    const onTouchCancel = makeTouchEnd(true);

    // 2. Mouse, Stylus & Synthetic Pointer Events
    const onPointerDown = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      if (e.pointerType === 'touch' && performance.now() < recentTouchUntil) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (shouldIgnore(e.target)) return;
      gesture = {
        id: e.pointerId,
        mode: 'pointer',
        pointerType: e.pointerType,
        x: e.clientX,
        y: e.clientY,
        lastX: e.clientX,
        t: performance.now(),
        locked: null,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!gesture || gesture.mode !== 'pointer' || gesture.id !== e.pointerId) return;
      const dx = e.clientX - gesture.x;
      const dy = e.clientY - gesture.y;
      gesture.lastX = e.clientX;
      if (!gesture.locked) {
        if (Math.hypot(dx, dy) < 8) return;
        gesture.locked = Math.abs(dx) > Math.abs(dy) * 1.05 ? 'x' : 'y';
        if (gesture.locked === 'x') {
          setIsSwiping(true);
          if (gesture.pointerType !== 'touch') {
            try { el.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
          }
        }
      }
      if (gesture.locked === 'x') setDragX(computeVisualX(dx));
    };

    const makePointerEnd = (cancelled: boolean) => (e: PointerEvent) => {
      if (!gesture || gesture.mode !== 'pointer' || gesture.id !== e.pointerId) return;
      const g = gesture;
      gesture = null;
      try { if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      finishGesture(g, e.clientX || g.lastX, cancelled);
    };
    const onPointerUp = makePointerEnd(false);
    const onPointerCancel = makePointerEnd(true);

    // 3. Trackpad Two-Finger Horizontal Swipe (Wheel)
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) * 1.25 || Math.abs(e.deltaX) < 5) return;
      e.preventDefault();
      const now = performance.now();
      if (now - wheelLastAt > 180) wheelAccum = 0;
      wheelLastAt = now;
      wheelAccum += e.deltaX;
      if (now >= wheelCooldownUntil && Math.abs(wheelAccum) >= 44) {
        const delta: 1 | -1 = wheelAccum > 0 ? 1 : -1;
        wheelAccum = 0;
        wheelCooldownUntil = now + 440;
        if (delta > 0 && optsRef.current.canSwipeNext) optsRef.current.onSwipe(1);
        else if (delta < 0 && optsRef.current.canSwipePrev) optsRef.current.onSwipe(-1);
      }
    };

    el.addEventListener('dragstart', onDragStart);
    el.addEventListener('click', onClickCapture, true);
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd);
    el.addEventListener('touchcancel', onTouchCancel);
    el.addEventListener('pointerdown', onPointerDown);
    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
    el.addEventListener('pointercancel', onPointerCancel);
    el.addEventListener('wheel', onWheel, { passive: false });

    return () => {
      el.removeEventListener('dragstart', onDragStart);
      el.removeEventListener('click', onClickCapture, true);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchCancel);
      el.removeEventListener('pointerdown', onPointerDown);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      el.removeEventListener('pointercancel', onPointerCancel);
      el.removeEventListener('wheel', onWheel);
      setIsSwiping(false);
      setDragX(0);
    };
  }, [el]);

  return { dragX, isSwiping };
}

/**
 * Cross-device drag-down-to-dismiss hook for sheet grab handles (touch + mouse/stylus).
 */
export function useSheetDismiss(handleEl: HTMLElement | null, onClose: () => void) {
  const [sheetY, setSheetY] = useState(0);
  const [isDismissing, setIsDismissing] = useState(false);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!handleEl) return;
    let drag: { id: number; mode: 'touch' | 'pointer'; startY: number; lastY: number } | null = null;
    let recentTouchUntil = 0;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t0 = e.touches[0];
      recentTouchUntil = performance.now() + 500;
      drag = { id: t0.identifier, mode: 'touch', startY: t0.clientY, lastY: t0.clientY };
      setIsDismissing(true);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!drag || drag.mode !== 'touch') return;
      const t0 = Array.from(e.touches).find((item) => item.identifier === drag!.id);
      if (!t0) return;
      e.preventDefault();
      drag.lastY = t0.clientY;
      setSheetY(Math.max(0, t0.clientY - drag.startY));
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!drag || drag.mode !== 'touch') return;
      const t0 = Array.from(e.changedTouches).find((item) => item.identifier === drag!.id);
      const dy = (t0 ? t0.clientY : drag.lastY) - drag.startY;
      drag = null;
      recentTouchUntil = performance.now() + 450;
      setIsDismissing(false);
      setSheetY(0);
      if (dy > 48) closeRef.current();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      if (e.pointerType === 'touch' && performance.now() < recentTouchUntil) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { id: e.pointerId, mode: 'pointer', startY: e.clientY, lastY: e.clientY };
      setIsDismissing(true);
      if (e.pointerType !== 'touch') {
        try { handleEl.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!drag || drag.mode !== 'pointer' || drag.id !== e.pointerId) return;
      drag.lastY = e.clientY;
      setSheetY(Math.max(0, e.clientY - drag.startY));
    };
    const onPointerEnd = (e: PointerEvent) => {
      if (!drag || drag.mode !== 'pointer' || drag.id !== e.pointerId) return;
      const dy = (e.clientY || drag.lastY) - drag.startY;
      drag = null;
      setIsDismissing(false);
      setSheetY(0);
      try { if (handleEl.hasPointerCapture?.(e.pointerId)) handleEl.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      if (dy > 48) closeRef.current();
    };

    handleEl.addEventListener('touchstart', onTouchStart, { passive: true });
    handleEl.addEventListener('touchmove', onTouchMove, { passive: false });
    handleEl.addEventListener('touchend', onTouchEnd);
    handleEl.addEventListener('touchcancel', onTouchEnd);
    handleEl.addEventListener('pointerdown', onPointerDown);
    handleEl.addEventListener('pointermove', onPointerMove);
    handleEl.addEventListener('pointerup', onPointerEnd);
    handleEl.addEventListener('pointercancel', onPointerEnd);

    return () => {
      handleEl.removeEventListener('touchstart', onTouchStart);
      handleEl.removeEventListener('touchmove', onTouchMove);
      handleEl.removeEventListener('touchend', onTouchEnd);
      handleEl.removeEventListener('touchcancel', onTouchEnd);
      handleEl.removeEventListener('pointerdown', onPointerDown);
      handleEl.removeEventListener('pointermove', onPointerMove);
      handleEl.removeEventListener('pointerup', onPointerEnd);
      handleEl.removeEventListener('pointercancel', onPointerEnd);
      setIsDismissing(false);
      setSheetY(0);
    };
  }, [handleEl]);

  return { sheetY, isDismissing };
}
