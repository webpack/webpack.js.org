/**
 * @jest-environment jsdom
 */
// eslint-disable-next-line import-x/no-extraneous-dependencies
import { describe, expect, it, jest } from "@jest/globals";
import { act, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router";

jest.unstable_mockModule("../../Contributors/Contributors.jsx", () => ({
  default: () => <div />,
}));

jest.unstable_mockModule("../../PageLinks/PageLinks.jsx", () => ({
  default: () => <div />,
}));

Object.defineProperty(window, "scrollTo", {
  value: jest.fn(),
  writable: true,
});

const { default: Page } = await import("../Page.jsx");

describe("Page component", () => {
  it("renders error message when content.__error exists", async () => {
    const content = {
      __error: true,
      message: "Failed to load page content.",
    };

    render(
      <MemoryRouter initialEntries={["/test"]}>
        <Page content={content} title="Test" path="/test" />
      </MemoryRouter>,
    );

    const errorElement = await screen.findByText(
      /failed to load page content/i,
    );
    expect(errorElement).toBeTruthy();
  });

  it("scrolls to and focuses a heading target on hash navigation, then cleans up tabindex on blur", () => {
    const scrollIntoView = jest.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;

    try {
      const content = () => (
        <div>
          <h2 id="entry points">Entry Points</h2>
        </div>
      );

      render(
        <MemoryRouter initialEntries={["/concepts/#entry%20points"]}>
          <Page content={content} title="Concepts" path="/concepts/" />
        </MemoryRouter>,
      );

      const heading = screen.getByRole("heading", { name: "Entry Points" });
      expect(scrollIntoView).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(heading);
      expect(heading.getAttribute("tabindex")).toBe("-1");

      heading.blur();
      expect(heading.getAttribute("tabindex")).toBeNull();
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  it("scrolls to but does not focus non-heading hash targets", () => {
    const scrollIntoView = jest.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;

    try {
      const content = () => (
        <div>
          <div id="custom-section">Section</div>
        </div>
      );

      render(
        <MemoryRouter initialEntries={["/concepts/#custom-section"]}>
          <Page content={content} title="Concepts" path="/concepts/" />
        </MemoryRouter>,
      );

      const section = screen.getByText("Section");
      expect(scrollIntoView).toHaveBeenCalledTimes(1);
      expect(document.activeElement).not.toBe(section);
      expect(section.getAttribute("tabindex")).toBeNull();
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  it("focuses a nested heading rendered asynchronously for a hash target", async () => {
    const scrollIntoView = jest.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;

    try {
      const { promise: asyncContent, resolve: resolveContent } =
        Promise.withResolvers();

      render(
        <MemoryRouter initialEntries={["/concepts/#lazy-heading"]}>
          <Page content={asyncContent} title="Concepts" path="/concepts/" />
        </MemoryRouter>,
      );

      resolveContent({
        default: () => (
          <div>
            <section>
              <h2 id="lazy-heading">Lazy Heading</h2>
            </section>
          </div>
        ),
      });

      const heading = await screen.findByRole("heading", {
        name: "Lazy Heading",
      });
      expect(scrollIntoView).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(heading);
      expect(heading.getAttribute("tabindex")).toBe("-1");
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  it("scrolls to and focuses a heading inserted later into a nested descendant", async () => {
    const scrollIntoView = jest.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;

    try {
      const content = () => (
        <div>
          <section data-testid="nested-container" />
        </div>
      );

      render(
        <MemoryRouter initialEntries={["/concepts/#lazy-nested"]}>
          <Page content={content} title="Concepts" path="/concepts/" />
        </MemoryRouter>,
      );

      expect(scrollIntoView).not.toHaveBeenCalled();

      const container = screen.getByTestId("nested-container");
      const heading = document.createElement("h2");
      heading.id = "lazy-nested";
      heading.textContent = "Lazy Nested";
      container.append(heading);

      await waitFor(() => {
        expect(scrollIntoView).toHaveBeenCalledTimes(1);
        expect(document.activeElement).toBe(heading);
        expect(heading.getAttribute("tabindex")).toBe("-1");
      });
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });

  it("waits for new route content before focusing a shared heading ID", async () => {
    const scrollIntoView = jest.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoView;
    let navigate;

    function TestHarness({ content }) {
      navigate = useNavigate();
      return <Page content={content} title="Docs" path="/docs/" />;
    }

    try {
      const { promise: pageAContent, resolve: resolvePageA } =
        Promise.withResolvers();
      const { promise: pageBContent, resolve: resolvePageB } =
        Promise.withResolvers();

      const { rerender } = render(
        <MemoryRouter initialEntries={["/page-a/"]}>
          <TestHarness content={pageAContent} />
        </MemoryRouter>,
      );

      resolvePageA({
        default: () => (
          <div>
            <h2 id="usage">Page A Usage</h2>
          </div>
        ),
      });

      const headingA = await screen.findByRole("heading", {
        name: "Page A Usage",
      });

      act(() => {
        navigate("/page-b/#usage");
      });
      rerender(
        <MemoryRouter initialEntries={["/page-a/"]}>
          <TestHarness content={pageBContent} />
        </MemoryRouter>,
      );

      expect(scrollIntoView).not.toHaveBeenCalled();
      expect(document.activeElement).not.toBe(headingA);

      resolvePageB({
        default: () => (
          <div>
            <h2 id="usage">Page B Usage</h2>
          </div>
        ),
      });

      const headingB = await screen.findByRole("heading", {
        name: "Page B Usage",
      });
      await waitFor(() => {
        expect(scrollIntoView).toHaveBeenCalledTimes(1);
        expect(document.activeElement).toBe(headingB);
        expect(headingB.getAttribute("tabindex")).toBe("-1");
      });
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });
});
