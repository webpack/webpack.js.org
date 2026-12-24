import PropTypes from "prop-types";
import { useCallback, useEffect, useState } from "react";
import { NavLink } from "react-router";
import ChevronRightIcon from "../../styles/icons/chevron-right.svg";
import BarIcon from "../../styles/icons/vertical-bar.svg";
import list2Tree from "../../utilities/list2Tree/index.js";

/**
 * Checks whether the sidebar item should be expanded
 * based on whether the current page URL matches this item's URL.
 *
 * @param {string} currentPage - The current page pathname
 * @param {string} url - The sidebar item URL
 * @returns {boolean}
 */
function isOpen(currentPage, url) {
  return new RegExp(`${currentPage}/?$`).test(url);
}

/**
 * Generate the url for the given anchor depending on the current page
 *
 * @param {string} url - The base URL
 * @param {object} anchor - The anchor object containing its id
 * @returns {string}
 */
function generateAnchorURL(url, anchor) {
  return anchor.id ? `${url}#${anchor.id}` : url;
}

/**
 * Move keyboard focus to the heading a sidebar anchor points at.
 *
 * Markdown headings are not focusable on their own, so the target is given
 * `tabindex="-1"` before it is focused. Without this the browser leaves focus
 * on the sidebar link, and keyboard and screen reader users lose their place
 * on the page after the jump.
 *
 * @param {string} id - The id of the anchor to focus
 * @returns {boolean} Whether a target was found and focused
 */
function focusAnchorTarget(id) {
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
 * Focus the heading an anchor link points at.
 *
 * @param {MouseEvent} event - The click event on the anchor link
 * @param {string} id - The id of the anchor to focus
 * @returns {void}
 */
function handleAnchorClick(event, id) {
  // Modified clicks open the link somewhere else, so leave focus where it is
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  if (focusAnchorTarget(id)) {
    return;
  }

  // The page content can still be loading; Page.jsx scrolls to the target once
  // it arrives, so focus it again after the route change has been handled
  setTimeout(() => {
    focusAnchorTarget(id);
  }, 0);
}

function scrollTop(event) {
  // there're two cases
  // 1. location.pathname or location.hash changes which will be handled by useEffect in Page.jsx
  // 2. location.pathname and location.hash doesn't change at all
  if (window.location.hash !== "") {
    // case 1
    return;
  }
  if (!event.metaKey && !event.ctrlKey) {
    // case 2
    window.scrollTo(0, 0);
  }
}

function Anchors({ anchors, url }) {
  return (
    <ul className="relative hidden flex-[0_0_100%] flex-wrap my-[0.35em] pl-6 overflow-hidden list-none leading-[19px] before:content-[''] before:absolute before:h-[calc(100%-0.6em)] before:top-0 before:left-6 before:border-l before:border-dashed before:border-[#777676] group-data-[open]/item:flex">
      {anchors.map((anchor) => (
        <li
          key={generateAnchorURL(url, anchor)}
          className="relative flex-[0_0_100%] my-1 first:mt-0 last:mb-0 pl-4 overflow-hidden whitespace-nowrap text-ellipsis before:content-[''] before:absolute before:w-2 before:left-0 before:top-[10px] before:border-b before:border-dashed before:border-[#777676]"
          title={anchor.title}
        >
          <NavLink
            to={generateAnchorURL(url, anchor)}
            className="text-[#2b3a42] hover:text-[#175d96] dark:text-[#b8b8b8] dark:hover:text-[#82b7f6]"
            onClick={(event) => handleAnchorClick(event, anchor.id)}
          >
            {anchor.title2}
          </NavLink>
          {anchor.children && <Anchors anchors={anchor.children} url={url} />}
        </li>
      ))}
    </ul>
  );
}

Anchors.propTypes = {
  anchors: PropTypes.array.isRequired,
  url: PropTypes.string.isRequired,
};

export default function SidebarItem({ title, anchors = [], url, currentPage }) {
  const [open, setOpen] = useState(() => isOpen(currentPage, url));

  useEffect(() => {
    setOpen(isOpen(currentPage, url));
  }, [currentPage, url]);

  const toggle = useCallback(() => {
    setOpen((prev) => !prev);
  }, []);

  const filteredAnchors = anchors.filter((anchor) => anchor.level > 1);
  const tree = list2Tree(title, filteredAnchors);

  return (
    <div
      className="group/item relative flex flex-wrap text-[15px] my-[0.6em]"
      data-open={open || undefined}
    >
      {anchors.length > 0 ? (
        <button
          className="bg-transparent border-none p-0 flex items-center"
          onClick={toggle}
          aria-label={`Toggle ${title} section`}
          aria-expanded={open}
        >
          <ChevronRightIcon
            width={15}
            height={17}
            fill="#175d96"
            className={`flex-none mt-[0.125em] mr-2 cursor-pointer text-[#175d96] dark:text-[#69a8ee] transition-all duration-250 hover:text-[#333] ${open ? "origin-center rotate-90" : ""}`}
          />
        </button>
      ) : (
        <BarIcon
          className="flex-none mt-[0.125em] mr-2 text-[#aaa] dark:text-[#69a8ee]"
          width={15}
          height={17}
          fill="#175d96"
        />
      )}

      <NavLink
        end
        key={url}
        data-testid="sidebar-item-title"
        className={({ isActive }) =>
          `flex-1 max-w-[85%] overflow-hidden whitespace-nowrap text-ellipsis ${isActive ? "font-semibold text-[#333] dark:text-white" : "text-[#2b3a42] dark:text-[#b8b8b8]"}`
        }
        to={url}
        onClick={scrollTop}
      >
        {title}
      </NavLink>

      {anchors.length > 0 ? <Anchors anchors={tree} url={url} /> : null}
    </div>
  );
}

SidebarItem.propTypes = {
  title: PropTypes.string,
  anchors: PropTypes.array,
  url: PropTypes.string,
  currentPage: PropTypes.string,
};
