/// <reference types="vite/client" />

/**
 * CSS module declarations — allows importing .css files in TypeScript.
 * Vite handles the actual transformation at build time.
 */
declare module '*.css' {
  const styles: { [className: string]: string }
  export default styles
}

/**
 * Environment variables declared in .env files.
 * All Vite env variables must be prefixed with VITE_ to be exposed to client code.
 */
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  // Add more env variables here as needed
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
