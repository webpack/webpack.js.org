// Import External Dependencies
import path from "node:path";
import CopyWebpackPlugin from "copy-webpack-plugin";
import RedirectWebpackPlugin from "redirect-webpack-plugin";
import { merge } from "webpack-merge";
import WebpackPwaManifest from "webpack-pwa-manifest";
import redirects from "./src/config/redirects.mjs";

// Load Common Configuration
import common from "./webpack.common.mjs";

export default (env) =>
  merge(common(env), {
    name: "ssg",
    mode: "production",
    target: "node",
    module: {
      parser: {
        javascript: {
          url: "relative",
        },
      },
    },
    entry: {
      index: "./server.jsx",
    },
    output: {
      filename: ".server/render.cjs",
      library: { type: "commonjs2", export: "default" },
    },
    // The server bundle only renders the pages and the stylesheet it emits is
    // unreferenced, so nothing here is worth minifying.
    optimization: {
      minimize: false,
    },
    plugins: [
      new RedirectWebpackPlugin({ redirects }),
      new CopyWebpackPlugin({
        patterns: [
          {
            from: "./assets/icon-square-small-slack.png",
            to: "./assets/",
          },
          {
            from: "./assets/icon-square-big.svg",
            to: "./assets/",
          },
          {
            from: "./assets/sponsors.svg",
            to: "./assets/",
          },
          {
            from: "./assets/supporters-*.png",
            to: "./",
          },
          {
            from: "./assets/robots.txt",
            to: "./",
          },
          "googlef7893965f8fb4e95.html",
          {
            from: ".well-known/atproto-did",
            to: ".well-known/",
          },
        ],
      }),
      new WebpackPwaManifest({
        name: "webpack Documentation",
        // eslint-disable-next-line camelcase
        short_name: "webpack",
        description: "webpack documentation web application",
        // eslint-disable-next-line camelcase
        background_color: "#2b3a42",
        // eslint-disable-next-line camelcase
        theme_color: "#2b3a42",
        display: "minimal-ui",
        inject: false,
        fingerprints: false,
        ios: true,
        scope: "/",
        // eslint-disable-next-line camelcase
        start_url: "/",
        orientation: "omit",
        icons: [
          {
            src: path.resolve("src/assets/icon-pwa-512x512.png"),
            sizes: [72, 96, 128, 144, 150, 192, 384, 512],
          },
          {
            src: path.resolve("src/assets/icon-pwa-512x512.png"),
            sizes: [120, 152, 167, 180],
            ios: true,
          },
        ],
      }),
    ],
  });
