/**
 * Decode a URL hash fragment into a DOM element ID.
 *
 * @param {string} hash - The URL hash (including leading "#")
 * @returns {string} The decoded element ID, or an empty string
 */
export function getAnchorId(hash) {
  if (!hash || !hash.startsWith("#")) {
    return "";
  }
  const raw = hash.slice(1);
  if (!raw) {
    return "";
  }
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/**
 * Scroll to an anchor target and move keyboard focus to heading targets
 * without leaving permanent tabindex attributes behind.
 *
 * @param {HTMLElement | null} element - The target DOM element
 * @param {{ focusHeadingsOnly?: boolean }} [options] - Focus options
 */
export function scrollToAndFocusAnchor(
  element,
  { focusHeadingsOnly = true } = {},
) {
  if (!element) {
    return;
  }

  element.scrollIntoView();

  if (focusHeadingsOnly && !/^H[1-6]$/i.test(element.tagName)) {
    return;
  }

  const needsTabIndex =
    !element.hasAttribute("tabindex") && element.tabIndex < 0;
  if (needsTabIndex) {
    element.setAttribute("tabindex", "-1");
    element.addEventListener(
      "blur",
      () => {
        element.removeAttribute("tabindex");
      },
      { once: true },
    );
  }

  element.focus({ preventScroll: true });
}
