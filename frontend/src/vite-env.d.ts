/// <reference types="vite/client" />

/**
 * Tipagem das variáveis de ambiente do Vite.
 *
 * Declarar aqui faz `import.meta.env.VITE_API_URL` ser reconhecido como string
 * (em vez de any) e transforma um erro de digitação no nome da variável em erro
 * de compilação.
 */
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
