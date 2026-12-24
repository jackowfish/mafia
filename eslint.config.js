import js from "@eslint/js";
import globals from "globals";

export default [
  js.configs.recommended,
  { files: ["*.js", "src/**", "test/**"], languageOptions: { globals: globals.node } },
  { files: ["public/js/**", "motion/**"], languageOptions: { globals: { ...globals.browser, io: "readonly" } } },
];
