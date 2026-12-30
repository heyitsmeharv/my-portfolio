import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";

export default [
  {
    // Build output, including the bundled Lambda and Terraform's copy of it.
    ignores: [
      "**/dist/**",
      "coverage/**",
      "**/node_modules/**",
      "**/.terraform/**",
    ],
  },

  js.configs.recommended,
  react.configs.flat.recommended,
  react.configs.flat["jsx-runtime"],

  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser },
    },
    settings: {
      react: { version: "detect" },
    },
    plugins: {
      "react-hooks": reactHooks,
    },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
      // The site doesn't use PropTypes.
      "react/prop-types": "off",
      // The posts are mostly prose, and escaping every ' and " as &apos; or
      // &quot; would make them hard to read and edit.
      "react/no-unescaped-entities": "off",
    },
  },

  // Config files, the likes Lambda, scripts and the tests run in
  // Node, not the browser.
  {
    files: [
      "*.config.js",
      ".commitlintrc.cjs",
      "infra/**/*.{js,mjs}",
      "tests/**/*.js",
    ],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
];
