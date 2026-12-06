import { useEffect, type PointerEvent } from 'react';
import {
  clearTouchFlightInput,
  touchFlightInput,
  type TouchFlightAction,
} from '../scene/flightInput';

const directions: readonly { action: TouchFlightAction; label: string; text: string }[] = [
  { action: 'left', label: 'Move left', text: '←' },
  { action: 'forward', label: 'Move forward', text: '↑' },
  { action: 'back', label: 'Move back', text: '↓' },
  { action: 'right', label: 'Move right', text: '→' },
];

export function TouchFlightControls({ walking }: { walking: boolean }) {
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) clearTouchFlightInput();
    };
    window.addEventListener('blur', clearTouchFlightInput);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('blur', clearTouchFlightInput);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearTouchFlightInput();
    };
  }, []);

  function button(action: TouchFlightAction, label: string, text: string) {
    function press(event: PointerEvent<HTMLButtonElement>) {
      if (event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      touchFlightInput.held.add(action);
      if (action === 'up' && walking) touchFlightInput.jumpRequested = true;
    }

    const release = () => { touchFlightInput.held.delete(action); };

    return (
      <button
        key={action}
        className="touch-flight-button"
        type="button"
        aria-label={label}
        onPointerDown={press}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
      >
        {text}
      </button>
    );
  }

  return (
    <div className="touch-flight-controls" role="group" aria-label="Touch movement">
      <div className="touch-flight-row">
        {directions.map(({ action, label, text }) => button(action, label, text))}
      </div>
      <div className="touch-flight-row">
        {button('up', walking ? 'Jump' : 'Ascend', walking ? 'Jump' : 'Up')}
        {!walking && button('down', 'Descend', 'Down')}
        {button('boost', walking ? 'Run' : 'Boost', walking ? 'Run' : 'Boost')}
      </div>
    </div>
  );
}
