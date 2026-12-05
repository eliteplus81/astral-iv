export type TouchFlightAction = 'forward' | 'back' | 'left' | 'right' | 'up' | 'down' | 'boost';

// The HUD writes held inputs. The flight controller consumes them once per frame.
export const touchFlightInput = {
  held: new Set<TouchFlightAction>(),
  jumpRequested: false,
};

export function clearTouchFlightInput() {
  touchFlightInput.held.clear();
  touchFlightInput.jumpRequested = false;
}
