/** @type {import("eslint").Linter.Config} */
module.exports = {
  root: true,
  extends: ["@tasks-app/eslint-config/react-internal.js"],
  parser: "@typescript-eslint/parser",
  rules: {
    "no-redeclare": "off",
  },
};
