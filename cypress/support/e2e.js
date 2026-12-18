"use strict";

// ***********************************************************
// This example support/index.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
// import "./commands.js";

// Alternatively you can use CommonJS syntax:
require("./commands");

// TEMPORARY diagnostics for the scroll.cy.js failure; revert before merge
const diagLoads = [];
Cypress.on("test:before:run", () => {
  diagLoads.length = 0;
});
Cypress.on("window:before:load", (win) => {
  diagLoads.push(`load ${win.location.pathname} t=${Date.now()}`);
  if (win.navigator.serviceWorker) {
    win.navigator.serviceWorker.addEventListener("controllerchange", () => {
      diagLoads.push(
        `controllerchange ${win.location.pathname} t=${Date.now()}`,
      );
    });
  }
  win.addEventListener("beforeunload", () => {
    diagLoads.push(`unload ${win.location.pathname} t=${Date.now()}`);
  });
});
Cypress.on("url:changed", (url) => {
  diagLoads.push(`url ${url} t=${Date.now()}`);
});
Cypress.on("fail", (err) => {
  const win = cy.state("window");
  const doc = win && win.document;
  if (doc) {
    const ids = [...doc.querySelectorAll("h2[id],h3[id]")]
      .map((el) => el.id)
      .slice(0, 12);
    err.message += `\nDIAG ${JSON.stringify({
      href: win.location.href,
      title: doc.title,
      readyState: doc.readyState,
      mdContent: Boolean(doc.querySelector("#md-content")),
      target: Boolean(doc.getElementById("compile-in-memory")),
      development: Boolean(doc.getElementById("development")),
      sw: Boolean(
        win.navigator.serviceWorker && win.navigator.serviceWorker.controller,
      ),
      ids,
      navType: (win.performance.getEntriesByType("navigation")[0] || {}).type,
      loads: diagLoads,
      text: doc.body ? doc.body.innerText.slice(0, 400) : null,
    })}`;
  }
  throw err;
});
