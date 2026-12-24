/**
 * @jest-environment jsdom
 */
// eslint-disable-next-line import-x/no-extraneous-dependencies
import { afterEach, describe, expect, it } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import {
  clearPendingAnchor,
  getPendingAnchorId,
} from "../../utilities/pendingAnchorFocus.js";
import SidebarItem from "./SidebarItem.jsx";

function renderWithRouter(ui, { route = "/" } = {}) {
  return render(<MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>);
}

describe("SidebarItem", () => {
  const defaultProps = {
    title: "Getting Started",
    url: "/guides/getting-started/",
    currentPage: "/guides/",
    anchors: [],
  };

  afterEach(() => {
    clearPendingAnchor();
  });

  it("renders the title", () => {
    renderWithRouter(<SidebarItem {...defaultProps} />);
    expect(screen.getByText("Getting Started")).toBeTruthy();
  });

  it("renders collapsed by default when not matching currentPage", () => {
    const { container } = renderWithRouter(<SidebarItem {...defaultProps} />);
    const wrapper = container.firstChild;
    expect(wrapper.getAttribute("data-open")).toBeNull();
  });

  it("renders expanded when url matches currentPage", () => {
    const { container } = renderWithRouter(
      <SidebarItem {...defaultProps} currentPage="/guides/getting-started" />,
    );
    const wrapper = container.firstChild;
    expect(wrapper.getAttribute("data-open")).toBe("true");
  });

  it("toggles open state when chevron button is clicked", () => {
    const anchors = [
      {
        id: "introduction",
        title: "Introduction",
        title2: "Introduction",
        level: 2,
      },
      { id: "setup", title: "Setup", title2: "Setup", level: 2 },
    ];
    const { container } = renderWithRouter(
      <SidebarItem {...defaultProps} anchors={anchors} />,
    );

    const wrapper = container.firstChild;
    expect(wrapper.getAttribute("data-open")).toBeNull();

    const toggleButton = screen.getByRole("button", {
      name: /toggle getting started section/i,
    });
    fireEvent.click(toggleButton);

    expect(wrapper.getAttribute("data-open")).toBe("true");

    fireEvent.click(toggleButton);
    expect(wrapper.getAttribute("data-open")).toBeNull();
  });

  it("renders anchor links when anchors are provided", () => {
    const anchors = [
      { id: "intro", title: "Introduction", title2: "Introduction", level: 2 },
      {
        id: "basic-setup",
        title: "Basic Setup",
        title2: "Basic Setup",
        level: 2,
      },
    ];
    renderWithRouter(<SidebarItem {...defaultProps} anchors={anchors} />);
    expect(screen.getByText("Introduction")).toBeTruthy();
    expect(screen.getByText("Basic Setup")).toBeTruthy();
  });

  it("renders a bar icon when no anchors are provided", () => {
    const { container } = renderWithRouter(
      <SidebarItem {...defaultProps} anchors={[]} />,
    );
    // No toggle button should exist when there are no anchors
    expect(screen.queryByRole("button")).toBeNull();
    // The wrapper should still render
    expect(container.firstChild).toBeTruthy();
  });

  it("moves focus to the heading an anchor link points at", () => {
    const heading = document.createElement("h2");
    heading.id = "basic-setup";
    heading.textContent = "Basic Setup";
    document.body.append(heading);

    const anchors = [
      {
        id: "basic-setup",
        title: "Basic Setup",
        title2: "Basic Setup",
        level: 2,
      },
    ];
    renderWithRouter(<SidebarItem {...defaultProps} anchors={anchors} />, {
      route: "/guides/getting-started/",
    });

    fireEvent.click(screen.getByRole("link", { name: "Basic Setup" }));

    expect(heading.getAttribute("tabindex")).toBe("-1");
    expect(document.activeElement).toBe(heading);
    expect(getPendingAnchorId()).toBeNull();

    heading.remove();
  });

  it("focuses the heading when the anchor id sits on a span inside it", () => {
    const heading = document.createElement("h3");
    const anchorTarget = document.createElement("span");
    anchorTarget.id = "setup";
    heading.append(anchorTarget);
    document.body.append(heading);

    const anchors = [
      { id: "setup", title: "Setup", title2: "Setup", level: 3 },
    ];
    renderWithRouter(<SidebarItem {...defaultProps} anchors={anchors} />, {
      route: "/guides/getting-started/",
    });

    fireEvent.click(screen.getByRole("link", { name: "Setup" }));

    expect(heading.getAttribute("tabindex")).toBe("-1");
    expect(document.activeElement).toBe(heading);

    heading.remove();
  });

  it("leaves focus to the destination page for an anchor on another page", () => {
    const heading = document.createElement("h2");
    heading.id = "examples";
    document.body.append(heading);

    const anchors = [
      { id: "examples", title: "Examples", title2: "Examples", level: 2 },
    ];
    renderWithRouter(
      <SidebarItem
        {...defaultProps}
        url="/plugins/split-chunks-plugin/"
        currentPage="/plugins/source-map-dev-tool-plugin/"
        anchors={anchors}
      />,
      { route: "/plugins/source-map-dev-tool-plugin/" },
    );

    fireEvent.click(screen.getByRole("link", { name: "Examples" }));

    expect(heading.hasAttribute("tabindex")).toBe(false);
    expect(document.activeElement).not.toBe(heading);
    expect(getPendingAnchorId()).toBe("examples");

    heading.remove();
  });

  it("leaves focus alone when the click opens the link somewhere else", () => {
    const heading = document.createElement("h2");
    heading.id = "introduction";
    document.body.append(heading);

    const anchors = [
      {
        id: "introduction",
        title: "Introduction",
        title2: "Introduction",
        level: 2,
      },
    ];
    renderWithRouter(<SidebarItem {...defaultProps} anchors={anchors} />, {
      route: "/guides/getting-started/",
    });

    const focusedBefore = document.activeElement;

    fireEvent.click(screen.getByRole("link", { name: "Introduction" }), {
      ctrlKey: true,
    });

    expect(document.activeElement).toBe(focusedBefore);
    expect(heading.hasAttribute("tabindex")).toBe(false);
    expect(getPendingAnchorId()).toBeNull();

    heading.remove();
  });

  it("matches snapshot", () => {
    const anchors = [
      { id: "step-1", title: "Step 1", title2: "Step 1", level: 2 },
    ];
    const { container } = renderWithRouter(
      <SidebarItem {...defaultProps} anchors={anchors} />,
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});
