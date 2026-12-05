import { useEffect, useRef } from 'react';

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]';

export function useModalFocus<T extends HTMLElement>(
  active: boolean,
  onDismiss?: () => void,
  returnFocusSelector?: string,
) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const panel = ref.current;
    if (!active || !panel) return;
    const opener = document.activeElement;
    panel.focus({ preventScroll: true });

    function handleKey(event: KeyboardEvent) {
      if (document.querySelector('dialog[open]')) return;
      if (event.key === 'Escape' && onDismiss) {
        event.preventDefault();
        onDismiss();
      }
      if (event.key !== 'Tab' || !panel) return;
      const controls = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))
        .filter((control) => control.getClientRects().length > 0);
      const first = controls[0];
      const last = controls.at(-1);
      const focused = document.activeElement;
      if (focused === panel || !panel.contains(focused) || focused === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }

    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      requestAnimationFrame(() => {
        if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
        const target = opener instanceof HTMLElement && opener.isConnected && opener !== document.body
          ? opener : returnFocusSelector ? document.querySelector<HTMLElement>(returnFocusSelector) : null;
        target?.focus({ preventScroll: true });
      });
    };
  }, [active, onDismiss, returnFocusSelector]);

  return ref;
}
