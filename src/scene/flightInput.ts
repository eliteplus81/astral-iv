export type TouchFlightAction = 'up' | 'down' | 'boost';

// The HUD writes held inputs. The flight controller consumes them once per frame.
export const touchFlightInput = {
  held: new Set<TouchFlightAction>(),
  forward: 0,
  strafe: 0,
  jumpRequested: false,
};

export function clearTouchFlightInput() {
  touchFlightInput.held.clear();
  touchFlightInput.forward = 0;
  touchFlightInput.strafe = 0;
  touchFlightInput.jumpRequested = false;
}
