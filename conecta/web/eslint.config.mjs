// Regras de lint do Ledgra Conecta (mesma base do HUB e do EXato). Rode `npm run lint`.
import next from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...next,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      // promessa do Supabase sem await não executa a consulta
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", ignoreRestSiblings: true }],
      "@next/next/no-img-element": "off",
      "no-restricted-globals": ["error", { name: "confirm", message: "Use a JanelaMotivo/Modal." }, { name: "alert", message: "Use a mensagem na tela." }],
    },
  },
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
];
export default config;
