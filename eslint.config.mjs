import js from "@eslint/js";
import globals from "globals";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    files: ["**/*.{js,mjs,cjs}"],
    plugins: { js },
    extends: ["js/recommended"],
    rules: {
      "no-unused-vars": "warn",
      "no-useless-escape": "warn",
      "no-useless-assignment": "warn",
      "no-extra-boolean-cast": "warn",
    },
    languageOptions: {
      globals: globals.browser
    }
  },
]);
