// JIMMY STUDIO V4 — paramètres modifiables
// IMPORTANT : une clé inscrite ici est PUBLIQUE si le site est publié sur GitHub Pages.
// Ne mettre une vraie clé ici que pour une copie locale NON publiée.
// Sur GitHub Pages : laisser la clé vide et utiliser « Connexion IA » (ou importer un JSON privé).
export const CONFIG = {
  NVIDIA_API_KEY: '', // Facultatif et local uniquement. Ne jamais publier une vraie clé.
  DEFAULT_MODE: 'auto', // 'auto' ou identifiant d'un modèle de la liste
  MODELS: {
    fast: 'nvidia/nemotron-3-nano-30b-a3b',
    advanced: 'nvidia/nemotron-3-super-120b-a12b',
    precise: 'qwen/qwen3.5-122b-a10b',
    backup: 'meta/llama-3.3-70b-instruct',
  },
  MAX_ATTEMPTS: 4,
  ATTEMPT_TIMEOUT_MS: 45000,
  TOTAL_TIMEOUT_MS: 140000,
  LOCAL_FALLBACK: true,
};
