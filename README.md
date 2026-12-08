# Jimmy Studio V4 — studio de mouvement 3D

Application web statique pour diriger un personnage 3D en langage naturel. L’interface sombre et responsive réunit la scène WebGL, le dialogue, 15 mouvements locaux, l’édition des 18 articulations et la génération NVIDIA dans un même espace de création. Le modèle original articulé est préservé (18 os, 44,3 Mo). Le site reste compatible avec GitHub Pages et les navigateurs modernes WebGL 2. Three.js 0.180.0 est chargé depuis jsDelivr.

## 1. Installer / mettre à jour sur GitHub Pages

1. Décompresse `Jimmy_Studio_V3_Complet.zip` dans un dossier.
2. Copie **tout le contenu** dans le dossier du dépôt existant (à la racine, pas dans un sous-dossier), y compris `.nojekyll` et `.gitignore`. Ne supprime pas `.git`. Supprime `worker/` et `wrangler.toml` s'ils restent d'une ancienne version.
3. GitHub Desktop → Commit to main → Push origin (ou Publish repository pour un nouveau dépôt). Le GLB de 44,3 Mo dépasse la limite de 25 Mo de l'interface d'envoi web.
4. GitHub → Settings → Pages → Deploy from a branch → main → / (root) → Save.
5. Ouvre l'adresse GitHub Pages. Recharge la page après une mise à jour.

## 2. Clé NVIDIA (deux options + fichier local)

Génère une clé sur https://build.nvidia.com/ . Ne la communique pas et ne la colle pas dans une conversation.

### Option A — recommandée sur GitHub Pages
Dans le site : Connexion IA → modèle Automatique → colle la clé dans le champ → Enregistrer. Elle reste seulement en mémoire dans cet onglet. Après rechargement, la saisir à nouveau.

### Option B — fichier privé à conserver sur ton appareil
Copie `cle-nvidia.exemple.json` sous le nom `cle-nvidia.prive.json`, remplace `COLLER_TA_CLE_ICI` par ta vraie clé. Garde ce fichier **hors du dépôt GitHub** et ne l'envoie jamais dans le ZIP à publier. Sur le site : Connexion IA → importer un fichier JSON privé → sélectionner le fichier. Le navigateur lit la clé localement et ne téléverse pas le fichier. Le fichier privé est également ignoré par Git, mais cela ne protège pas un fichier publié par erreur. Après rechargement, importe-le à nouveau.

### Option C — démarrage automatique, seulement pour un site local non publié
Dans `config.js`, modifie la ligne `NVIDIA_API_KEY: '',` en `NVIDIA_API_KEY: 'nvapi-TA_CLE',` avec ta vraie clé. Elle est alors chargée automatiquement au démarrage. **Ne publie jamais cette version de config.js** : sur GitHub Pages, tout visiteur peut télécharger et lire les fichiers JavaScript, même si tu es le seul à connaître l'adresse. L'accès à la page et la confidentialité de la clé sont deux choses distinctes. Si la clé est publiée par erreur, révoque-la et crée-en une autre.

## 3. Modèles et choix automatique

Tous les réglages sont dans `config.js`. Aucune autre modification nécessaire.

- `DEFAULT_MODE: 'auto'` : automatique, ou l'identifiant exact d'un modèle configuré pour le choisir en priorité.
- `MODELS.fast` : NVIDIA Nemotron 3 Nano 30B (demande simple).
- `MODELS.precise` : Qwen3.5 122B (demande intermédiaire, plusieurs contraintes).
- `MODELS.advanced` : NVIDIA Nemotron 3 Super 120B (demande complexe).
- `MODELS.backup` : Meta Llama 3.3 70B (secours supplémentaire).
- `MAX_ATTEMPTS: 4` : nombre maximal de modèles testés.
- `ATTEMPT_TIMEOUT_MS: 45000` et `TOTAL_TIMEOUT_MS: 140000` : délais maximum, en millisecondes.
- `LOCAL_FALLBACK: true` : en cas d'échec complet de NVIDIA, tenter une animation locale approximative si reconnue. Mettre `false` pour désactiver.

Le modèle est choisi par des règles locales fondées sur la longueur et le contenu de la commande, sans consommer d'appel IA supplémentaire. Un modèle indisponible, une réponse invalide, une erreur HTTP récupérable (y compris 429) ou un délai dépassé déclenche l'essai suivant. Une clé invalide (401), des crédits épuisés (402), un échec réseau/CORS ou une annulation arrêtent la chaîne. Les quotas peuvent être communs aux modèles. Aucun modèle n'est garanti disponible sur tous les comptes. Le mode manuel définit une priorité, mais garde les secours. Le statut du modèle est affiché dans le panneau de commande.

## 4. Tester localement

Depuis le dossier décompressé :

```bash
python3 -m http.server 8000
```

Puis ouvre http://localhost:8000 (ne pas ouvrir en file://). Pour les tests de logique : `npm test` avec Node.js 22+ (aucun npm install nécessaire).

## 5. Limites et confidentialité

La clé est envoyée uniquement à l'URL HTTPS NVIDIA intégrée. Pas de stockage automatique, pas de télémétrie de Jimmy Studio. Le navigateur doit être autorisé à joindre NVIDIA (CORS). Si NVIDIA refuse l'accès depuis le navigateur, changer de modèle ne contournera pas CORS ; le mode local sans IA reste utilisable. GitHub Pages n'est pas privé par défaut. Le GLB et le code seront accessibles aux visiteurs du site public. Vérifie les droits de publication du modèle.

15 animations locales, compositions simples, génération de poses inédites via NVIDIA, contrôle des 18 articulations, pause/arrêt, vitesse, voix, import/export JSON. Les mouvements restent limités par le squelette ; il ne s'agit pas d'une simulation physique. Les animations personnalisées peuvent être imparfaites.

Vérifications V4 : tests JavaScript des 15 actions, de la validation des plans, du routage multi-modèles, des modes manuel/automatique, du repli sur 404/429/réponse invalide/timeout et de l’arrêt sur 401/402/CORS/annulation. Les appels NVIDIA réels nécessitent ta clé et les autorisations de ton compte. Les tests utilisent une clé fictive et des réponses simulées. Le GLB, le rendu WebGL et l’interface doivent être contrôlés dans un navigateur moderne après chaque modification du modèle.
