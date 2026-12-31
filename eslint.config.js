import parser from "@typescript-eslint/parser";
export default [
  {
    files: ["src/**/*.{tsx,js}"],
    languageOptions: { parser },
    rules: {
      "no-dupe-keys": "error",
      "no-unreachable": "error",
      "no-constant-condition": "error",
      "no-eval": "error",
      "no-fallthrough": "error",
      "no-duplicate-case": "error",
    },
  },
];
