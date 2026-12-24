/**
 * Focus handling for Table of Contents links.
 *
 * A TOC link can point at another page. That page's heading does not exist yet
 * when the link is activated, so the id is recorded here and Page.jsx focuses
 * it once the destination content has been rendered and scrolled to.
 */

/** @type {string|null} */
let pendingAnchorId = null;

/**
 * Focus the heading an anchor id belongs to, making it focusable first.
 *
 * @param {string} id - The anchor id to focus
 * @returns {boolean} Whether a target was found and focused
 */
export function focusAnchorTarget(id) {
  if (!id) {
    return false;
  }

  const element = document.getElementById(id);

  if (!element) {
    return false;
  }

  // The id can also sit on a span inside the heading, so prefer the heading
  const target = element.closest("h1, h2, h3, h4, h5, h6") || element;

  if (!target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
  }

  target.focus({ preventScroll: true });

  return true;
}

/**
 * Record the anchor id the destination page should focus once it renders.
 *
 * @param {string} id - The anchor id to focus later
 * @returns {void}
 */
export function requestAnchorFocus(id = null) {
  pendingAnchorId = id;
}

/**
 * Read the recorded anchor id without consuming it.
 *
 * @returns {string|null} The pending anchor id, if any
 */
export function getPendingAnchorId() {
  return pendingAnchorId;
}

/**
 * Forget a recorded anchor id, for a navigation that has no anchor of its own.
 *
 * @returns {void}
 */
export function clearPendingAnchor() {
  pendingAnchorId = null;
}

/**
 * Focus the recorded anchor id, if its heading is on the page.
 *
 * The id is only consumed once a heading was found, so a page whose content is
 * still loading can retry when the content arrives.
 *
 * @returns {boolean} Whether a pending id was found and focused
 */
export function focusPendingAnchor() {
  if (!pendingAnchorId) {
    return false;
  }

  if (!focusAnchorTarget(pendingAnchorId)) {
    return false;
  }

  pendingAnchorId = null;

  return true;
}
