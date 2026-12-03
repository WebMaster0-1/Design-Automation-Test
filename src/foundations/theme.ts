/**
 * Colour mode helpers.
 *
 * The theme lives on <html data-theme="light|dark">; tokens.css does the rest.
 * Switching it directly makes the page flicker, because some components have their
 * own colour transitions and others change instantly. setColorMode() switches the
 * whole page at once:
 *  - View Transitions API (Chrome, Edge, Safari 18+): one crossfade of the whole page.
 *  - Fallback: every element gets the same short colour transition while the switch happens.
 *  - prefers-reduced-motion: switches instantly.
 */

export type ColorMode = 'light' | 'dark';

const TRANSITION_CLASS = 'fmdq-theme-transitioning';
/** Suspends component transitions so they don't replay under the crossfade. */
const INSTANT_CLASS = 'fmdq-theme-instant';
const FALLBACK_MS = 300;

export const getColorMode = (): ColorMode =>
  typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark'
    ? 'dark'
    : 'light';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

export interface SetColorModeOptions {
  /** Animate the change. Default true. */
  animate?: boolean;
  /**
   * Runs inside the same transition as the attribute change, so state updates
   * (e.g. a toggle's checked state) land in the same frame. Wrap React updates in flushSync.
   */
  onUpdate?: () => void;
}

export function setColorMode(mode: ColorMode, { animate = true, onUpdate }: SetColorModeOptions = {}) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const apply = () => {
    root.setAttribute('data-theme', mode);
    onUpdate?.();
  };

  if (!animate || getColorMode() === mode || prefersReducedMotion()) {
    apply();
    return;
  }

  const doc = document as ViewTransitionDocument;
  if (typeof doc.startViewTransition === 'function') {
    const vt = doc.startViewTransition(() => {
      root.classList.add(INSTANT_CLASS);
      apply();
    });
    vt.finished.finally(() => root.classList.remove(INSTANT_CLASS));
    return;
  }

  root.classList.add(TRANSITION_CLASS);
  apply();
  window.setTimeout(() => root.classList.remove(TRANSITION_CLASS), FALLBACK_MS);
}

export const toggleColorMode = (options?: SetColorModeOptions) =>
  setColorMode(getColorMode() === 'dark' ? 'light' : 'dark', options);
