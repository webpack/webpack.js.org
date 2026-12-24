import { defineConfig, globalIgnores } from "eslint/config";
import configs from "eslint-config-webpack/configs.js";
import cypressPlugin from "eslint-plugin-cypress";
import * as mdx from "eslint-plugin-mdx";
import globals from "globals";

export default defineConfig([
  globalIgnores([
    "**/dist/",
    "**/examples/",
    "**/printable.mdx",
    "src/content/loaders/_*.mdx",
    "src/content/plugins/_*.mdx",
    "src/content/contribute/Governance-*.mdx",
    ".github/**/*.md",
    "**/README.md",
    "src/mdx-components.mjs",
    "**/setupTests.js",
    ".vale/",
    // JSON blocks in docs hold comments and fragments such as `...`
    "**/*.mdx/*.json",
  ]),
  {
    extends: [configs.recommended],
    rules: {
      "no-console": "off",
      "n/no-unsupported-features/node-builtins": "off",
    },
  },
  {
    extends: [configs["browser/recommended-outdated-module"]],
    files: [
      "src/components/**/*.{js,jsx}",
      "src/components/CarbonAd/useCarbonAd.mjs",
      "src/utilities/pendingAnchorFocus.js",
      "src/utilities/test-local-storage.js",
      "src/*.jsx",
      "src/sw.js",
    ],
    rules: {
      "unicorn/prefer-global-this": "off",
      // eslint-import-resolver-node predates `exports` maps, and react-router 8
      // is ESM only with no `main`, so the resolver cannot find it.
      "import-x/no-unresolved": ["error", { ignore: ["^react-router$"] }],
    },
  },
  {
    files: ["cypress/**/*.js"],
    extends: [cypressPlugin.configs.recommended],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        ...cypressPlugin.configs.globals.languageOptions.globals,
      },
    },
    rules: {
      "no-unused-expressions": "off",
    },
  },
  {
    ...mdx.flat,
    files: ["**/*.mdx"],
    linterOptions: {
      // Buggy with mdx
      reportUnusedDisableDirectives: "off",
    },
    processor: mdx.createRemarkProcessor({
      lintCodeBlocks: true,
    }),
  },
  {
    ...mdx.flatCodeBlocks,
    languageOptions: {
      sourceType: "module",
      ecmaVersion: "latest",
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
          globalReturn: true,
          impliedStrict: true,
        },
      },
    },
    files: ["**/*.mdx/*.{js,jsx,javascript}"],
    rules: {
      ...configs["markdown/recommended"].find(
        (item) => item.name === "markdown/code-blocks/js",
      ).rules,
      "func-names": "off",
      "no-duplicate-imports": "off",
      "n/exports-style": "off",
      "import-x/no-amd": "off",
      "import-x/extensions": "off",
      "import-x/default": "off",
      "unicorn/prefer-top-level-await": "off",
      // Examples show what users write and what webpack emits, not house style
      "@stylistic/spaced-comment": "off",
      "no-use-before-define": "off",
      "performance/require-precompiled-schema": "off",
      "unicorn/consistent-json-file-read": "off",
      "unicorn/no-accidental-bitwise-operator": "off",
      "unicorn/no-invalid-argument-count": "off",
      "unicorn/no-multiple-promise-resolver-calls": "off",
      "unicorn/no-useless-logical-operand": "off",
      "unicorn/prefer-boolean-return": "off",
      "unicorn/prefer-else-if": "off",
      "unicorn/prefer-global-this": "off",
      "unicorn/prefer-https": "off",
      "unicorn/prefer-minimal-ternary": "off",
      "unicorn/prefer-split-limit": "off",
    },
  },
]);
