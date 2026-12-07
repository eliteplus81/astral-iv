import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, ChevronsUp, Zap } from 'lucide-react';
import {
  clearTouchFlightInput,
  touchFlightInput,
  type TouchFlightAction,
} from '../scene/flightInput';

const STICK_RANGE = 34;
const STICK_DEAD_ZONE = 5;

export function TouchFlightControls({ walking }: { walking: boolean }) {
  const padRef = useRef<HTMLDivElement>(null);
  const stickPointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const actionPointers = useRef(new Map<number, TouchFlightAction>());

  useEffect(() => {
    const reset = () => {
      stickPointer.current = null;
      actionPointers.current.clear();
      padRef.current?.removeAttribute('data-active');
      clearTouchFlightInput();
    };
    const handleVisibilityChange = () => {
      if (document.hidden) reset();
    };
    const orientation = window.matchMedia('(orientation: portrait)');
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    orientation.addEventListener('change', reset);
    return () => {
      window.removeEventListener('blur', reset);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      orientation.removeEventListener('change', reset);
      reset();
    };
  }, [walking]);

  function startStick(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || stickPointer.current) return;
    const pad = event.currentTarget;
    const bounds = pad.getBoundingClientRect();
    pad.setPointerCapture(event.pointerId);
    stickPointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    pad.style.setProperty('--stick-x', `${event.clientX - bounds.left}px`);
    pad.style.setProperty('--stick-y', `${event.clientY - bounds.top}px`);
    pad.style.setProperty('--thumb-x', '0px');
    pad.style.setProperty('--thumb-y', '0px');
    pad.dataset.active = '';
  }

  function moveStick(event: PointerEvent<HTMLDivElement>) {
    const origin = stickPointer.current;
    if (!origin || origin.id !== event.pointerId) return;

    const x = event.clientX - origin.x;
    const y = event.clientY - origin.y;
    const distance = Math.hypot(x, y);
    const visualScale = STICK_RANGE / Math.max(STICK_RANGE, distance);
    const strength = Math.min(1, Math.max(0, distance - STICK_DEAD_ZONE) / (STICK_RANGE - STICK_DEAD_ZONE));
    const inputScale = distance > 0 ? strength / distance : 0;
    touchFlightInput.strafe = x * inputScale;
    touchFlightInput.forward = -y * inputScale;
    event.currentTarget.style.setProperty('--thumb-x', `${x * visualScale}px`);
    event.currentTarget.style.setProperty('--thumb-y', `${y * visualScale}px`);
  }

  function stopStick(event: PointerEvent<HTMLDivElement>) {
    if (stickPointer.current?.id !== event.pointerId) return;
    stickPointer.current = null;
    touchFlightInput.strafe = 0;
    touchFlightInput.forward = 0;
    event.currentTarget.removeAttribute('data-active');
  }

  function button(action: TouchFlightAction, label: string, icon: ReactNode) {
    function press(event: PointerEvent<HTMLButtonElement>) {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      actionPointers.current.set(event.pointerId, action);
      touchFlightInput.held.add(action);
      if (action === 'up' && walking) touchFlightInput.jumpRequested = true;
    }

    function release(event: PointerEvent<HTMLButtonElement>) {
      actionPointers.current.delete(event.pointerId);
      if (![...actionPointers.current.values()].includes(action)) touchFlightInput.held.delete(action);
    }

    return (
      <button
        className={`touch-flight-button is-${action}`}
        type="button"
        aria-label={label}
        onPointerDown={press}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
      >
        {icon}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <div className="touch-flight-controls" role="group" aria-label="Touch movement">
      <div
        ref={padRef}
        className="touch-stick-zone"
        role="group"
        aria-label="Movement thumbstick. Touch and drag to move."
        onPointerDown={startStick}
        onPointerMove={moveStick}
        onPointerUp={stopStick}
        onPointerCancel={stopStick}
        onLostPointerCapture={stopStick}
      >
        <div className="touch-stick-ring" aria-hidden="true">
          <div className="touch-stick-thumb" />
        </div>
      </div>
      <div className="touch-actions" role="group" aria-label={walking ? 'Ground actions' : 'Flight actions'}>
        {button('up', walking ? 'Jump' : 'Rise', walking ? <ChevronsUp aria-hidden="true" /> : <ArrowUpFromLine aria-hidden="true" />)}
        {!walking && button('down', 'Descend', <ArrowDownToLine aria-hidden="true" />)}
        {button('boost', walking ? 'Run' : 'Boost', <Zap aria-hidden="true" />)}
      </div>
    </div>
  );
}
