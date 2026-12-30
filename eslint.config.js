import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";

export default [
  {
    ignores: ["dist/**", "coverage/**", "**/node_modules/**"],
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
