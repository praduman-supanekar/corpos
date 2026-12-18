/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly PRIMARY_API_URL?: string;
  readonly SECONDARY_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
