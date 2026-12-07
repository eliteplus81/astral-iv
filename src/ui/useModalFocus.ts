import { useEffect, useRef } from 'react';

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], details > summary:first-of-type, [tabindex="0"]';

export function useModalFocus<T extends HTMLElement>(
  active: boolean,
  onDismiss?: () => void,
  returnFocusSelector?: string,
) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const panel = ref.current;
    if (!active || !panel) return;
    const focused = document.activeElement;
    const opener = focused instanceof HTMLElement && focused !== document.body ? focused : null;
    const openedByKeyboard = opener?.matches(':focus-visible');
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
        const previous = opener?.isConnected && !opener.closest('[inert], [hidden]') ? opener : null;
        const fallback = returnFocusSelector ? document.querySelector<HTMLElement>(returnFocusSelector) : null;
        (openedByKeyboard ? previous ?? fallback : fallback ?? previous)?.focus({ preventScroll: true });
      });
    };
  }, [active, onDismiss, returnFocusSelector]);

  return ref;
}
