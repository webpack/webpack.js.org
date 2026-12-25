// Import External Dependencies
import PropTypes from "prop-types";
import { Fragment, useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Outlet, Route, Routes, useLocation, useNavigate } from "react-router";

// Import Utilities
/* eslint import-x/no-unresolved: ["error", { ignore: ["_content\.json$", "^react-router$"] }] */
import Content from "../../_content.json";
import OgImage from "../../assets/icon-pwa-512x512.png";
import Logo from "../../assets/logo-on-white-bg.svg";
import Favicon from "../../favicon.ico";
import {
  extractPages,
  extractSections,
  getPageDescription,
  getPageTitle,
} from "../../utilities/content-utils.mjs";
import getAdjacentPages from "../../utilities/get-adjacent-pages/index.mjs";
import isClient from "../../utilities/is-client.js";

// Import Components
import Container from "../Container/Container.jsx";
import Footer from "../Footer/Footer.jsx";
import Navigation from "../Navigation/Navigation.jsx";
import OfflineBanner from "../OfflineBanner/OfflineBanner.jsx";
import Page from "../Page/Page.jsx";
import PageNotFound from "../PageNotFound/PageNotFound.jsx";
import ReadingProgress from "../ReadingProgress/ReadingProgress.jsx";
import ScrollToTop from "../ScrollToTop/ScrollToTop.jsx";
import Sidebar from "../Sidebar/Sidebar.jsx";
import SidebarMobile from "../SidebarMobile/SidebarMobile.jsx";
import Splash from "../Splash/Splash.jsx";
import Sponsors from "../Sponsors/Sponsors.jsx";

// Load Styling
import "../../styles/index.css";

// Load Content Tree

import clientSideRedirections from "./clientSideRedirections.js";

function Site(props) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  /**
   * Toggle the mobile sidebar
   *
   */
  const _toggleSidebar = () => {
    setMobileSidebarOpen(!mobileSidebarOpen);
  };

  /**
   * Strip any non-applicable properties
   *
   * @param  {array} array - ...
   * @return {array}       - ...
   */
  const _strip = (array) => {
    const anchorTitleIndex = array.findIndex(
      (item) => item.name.toLowerCase() === "index.mdx",
    );

    if (anchorTitleIndex !== -1) {
      array.unshift(array[anchorTitleIndex]);

      array.splice(anchorTitleIndex + 1, 1);
    }

    return array
      .map(
        ({
          title,
          name,
          url,
          group,
          sort,
          anchors,
          children,
          date,
          teaser,
        }) => ({
          title: title || name,
          content: title || name,
          url,
          group,
          sort,
          anchors,
          date,
          teaser,
          children: children ? _strip(children) : [],
        }),
      )
      .filter(
        (page) =>
          page.title !== "printable.mdx" && !page.content.includes("Printable"),
      );
  };

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    let leaving = false;
    const onLeave = () => {
      leaving = true;
    };
    const onControllerChange = () => {
      // a reload here would cancel a navigation that has already started
      if (leaving) return;
      leaving = true;
      window.location.reload();
    };
    window.addEventListener("beforeunload", onLeave);
    navigator.serviceWorker.addEventListener(
      "controllerchange",
      onControllerChange,
    );
    return () => {
      window.removeEventListener("beforeunload", onLeave);
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange,
      );
    };
  }, []);

  useEffect(() => {
    if (
      isClient &&
      process.env.NODE_ENV === "production" && // only register sw.js in production
      "serviceWorker" in navigator
    ) {
      // dynamic load sw
      import("workbox-window/Workbox.mjs").then(({ Workbox }) => {
        const wb = new Workbox("/sw.js");

        // listen to `waiting` event
        wb.addEventListener("waiting", () => {
          // log and show updateBox
          console.log(
            "A new service worker has installed, but it can't activate until all tabs running the current version have been unloaded",
          );
        });

        // register the service worker
        wb.register();
      });
    }
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") {
      if (!window.gtag) {
        const GA4_ID = "G-KGQCZQ8B8H";
        const script = document.createElement("script");
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
        document.head.appendChild(script);

        window.dataLayer ||= [];
        window.gtag = function gtag() {
          // eslint-disable-next-line prefer-rest-params
          window.dataLayer.push(arguments);
        };

        window.gtag("js", new Date());
        window.gtag("config", GA4_ID, {
          // eslint-disable-next-line camelcase
          send_page_view: false,
        });
      }

      window.gtag("event", "page_view", {
        // eslint-disable-next-line camelcase
        page_path: location.pathname + location.search,
        // eslint-disable-next-line camelcase
        page_title: document.title,
      });
    }
  }, [location.pathname, location.search]);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const sections = extractSections(Content);
  const section = sections.find(({ url }) => location.pathname.startsWith(url));
  const pages = extractPages(Content);
  const sidebarPages = _strip(
    section
      ? section.children
      : Content.children.filter(
          (item) => item.type !== "directory" && item.url !== "/",
        ),
  );

  // not to show in sub navbar
  const excludeItems = ["contribute", "blog"];

  const title = getPageTitle(Content, location.pathname);

  const description =
    getPageDescription(Content, location.pathname) ||
    "webpack is a module bundler for JavaScript, CSS, HTML, WebAssembly and assets. It builds a dependency graph from your project and emits optimized bundles for browsers, Node.js, Deno, Bun and other environments.";

  function isPrintPage(url) {
    return url.includes("/printable");
  }

  // As github pages uses trailing slash, we need to provide it to canonicals for consistency
  // between canonical href and final url served by github pages.
  function enforceTrailingSlash(url) {
    return url.replace(/\/?$/, "/");
  }

  // Enable client side redirection
  // See https://github.com/webpack/webpack.js.org/pull/5146#discussion_r663510210
  useEffect(() => {
    const target = clientSideRedirections(location);
    if (target) {
      navigate(target, { replace: true });
    }
  }, [location, navigate]);

  useEffect(() => {
    if (location.pathname === "/" && !location.hash) {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-900">
      <Helmet>
        <html lang="en" />
        <meta charset="utf-8" />
        <meta name="theme-color" content="#2B3A42" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {isPrintPage(location.pathname) ? (
          <meta name="robots" content="noindex,nofollow" />
        ) : null}
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:site_name" content="webpack" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta
          property="og:description"
          name="description"
          content={description}
        />
        <meta
          property="og:image"
          content={`https://webpack.js.org${OgImage}`}
        />
        <meta property="twitter:card" content="summary" />
        <meta property="twitter:site" content="@webpack" />
        <meta property="twitter:creator" content="@webpack" />
        <meta property="twitter:domain" content="https://webpack.js.org/" />
        <link rel="icon" type="image/x-icon" href={Favicon} />
        {process.env.NODE_ENV === "production" && (
          <link rel="manifest" href="/manifest.json" />
        )}
        <link
          rel="canonical"
          href={`https://webpack.js.org${enforceTrailingSlash(
            location.pathname,
          )}`}
        />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="webpack Blog"
          href="https://webpack.js.org/feed.xml"
        />
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="icon" sizes="192x192" href="/icon_192x192.png" />
        <link rel="icon" sizes="512x512" href="/icon_512x512.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black" />
        <meta name="apple-mobile-web-app-title" content="webpack" />
        <link rel="apple-touch-icon" href="/icon_180x180.png" />
        <link rel="mask-icon" href={Logo} color="#465e69" />
        <meta name="msapplication-TileImage" content="/icon_150x150.png" />
        <meta name="msapplication-TileColor" content="#465e69" />
      </Helmet>
      <div className="z-[100] fixed w-full">
        <OfflineBanner />
        <Navigation
          pathname={location.pathname}
          hash={location.hash}
          toggleSidebar={_toggleSidebar}
          links={[
            {
              content: "Documentation",
              ariaLabel: "webpack documentation",
              url: "/concepts/",
              isActive: (_, location) =>
                /^\/(api|concepts|configuration|guides|loaders|migrate|plugins)/.test(
                  location.pathname,
                ),
              children: _strip(
                sections.filter(({ name }) => !excludeItems.includes(name)),
              ),
            },
            {
              content: "Contribute",
              url: "/contribute/",
              ariaLabel: "contribute to webpack",
            },
            { content: "Blog", url: "/blog/", ariaLabel: "webpack blog" },
          ]}
        />
        {location.pathname !== "/" && <ReadingProgress />}
      </div>

      {mounted ? (
        <SidebarMobile
          isOpen={mobileSidebarOpen}
          sections={_strip(Content.children)}
          toggle={_toggleSidebar}
        />
      ) : null}

      <Routes>
        <Route index element={<Splash />} />
        <Route
          element={
            <div className="flex-[1_1_auto] relative mt-[74px] md:mt-[110px] print:mt-0">
              <Container className="flex relative">
                <Outlet />
              </Container>
            </div>
          }
        >
          <Route path="app-shell" element={<Fragment />} />
          {pages.map((page) => {
            const path = page.path.replace("src/content/", "");
            const { previous, next } = getAdjacentPages(
              sidebarPages,
              page,
              "url",
            );
            return (
              <Route
                key={page.url}
                path={page.url}
                element={
                  // eslint-disable-next-line no-use-before-define -- hoisted declaration, rendered after module load
                  <PageElement
                    currentPage={location.pathname}
                    sidebarPages={sidebarPages}
                    page={page}
                    next={next}
                    previous={previous}
                    loadContent={props.loadContent}
                    path={path}
                  />
                }
              />
            );
          })}
          <Route path="*" element={<PageNotFound />} />
        </Route>
      </Routes>
      <ScrollToTop />
      <Footer />
    </div>
  );
}

Site.propTypes = {
  loadContent: PropTypes.func,
};

export default Site;

function PageElement(props) {
  const { currentPage, sidebarPages, page, previous, next } = props;
  const content = props.loadContent(props.path);
  return (
    <Fragment>
      <Sponsors />
      <Sidebar
        className="flex-[0_0_280px]"
        currentPage={currentPage}
        pages={sidebarPages}
      />
      <Page
        {...page}
        content={content}
        previous={previous}
        next={next}
        pages={sidebarPages}
      />
    </Fragment>
  );
}

PageElement.propTypes = {
  currentPage: PropTypes.string,
  sidebarPages: PropTypes.array,
  pages: PropTypes.array,
  previous: PropTypes.object,
  next: PropTypes.object,
  page: PropTypes.object,
  loadContent: PropTypes.func,
  path: PropTypes.string,
};
