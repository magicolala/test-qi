# Architecture - Application Test de QI (Matrices Progressives)

## 📁 Arborescence Complète du Projet

```
test-qi/
├── .next/                          # Build Next.js (gitignored)
├── .vercel/                        # Config Vercel (gitignored)
├── public/                         # Assets statiques
│   ├── images/
│   │   ├── logo.svg
│   │   └── favicon.ico
│   └── fonts/                      # Polices personnalisées (optionnel)
├── src/
│   ├── app/                        # App Router Next.js 14+
│   │   ├── layout.tsx              # Root layout (Server Component)
│   │   ├── page.tsx                # Page d'accueil (Server Component)
│   │   ├── globals.css             # Styles globaux Tailwind
│   │   ├── favicon.ico
│   │   ├── opengraph-image.png     # SEO Open Graph
│   │   ├── robots.txt              # SEO Robots
│   │   ├── sitemap.ts              # SEO Sitemap dynamique
│   │   │
│   │   ├── test/                   # Route test de QI
│   │   │   ├── page.tsx            # Page de démarrage du test
│   │   │   ├── [sessionId]/        # Route dynamique session
│   │   │   │   ├── page.tsx        # Page test en cours
│   │   │   │   └── loading.tsx     # Loading UI
│   │   │   └── resultats/
│   │   │       ├── page.tsx        # Page résultats
│   │   │       └── [sessionId]/
│   │   │           └── page.tsx    # Résultats détaillés
│   │   │
│   │   ├── a-propos/
│   │   │   └── page.tsx            # Page à propos
│   │   │
│   │   ├── api/                    # API Routes (Route Handlers)
│   │   │   ├── test/
│   │   │   │   ├── start/          # POST - Démarrer un test
│   │   │   │   │   └── route.ts
│   │   │   │   ├── submit/         # POST - Soumettre une réponse
│   │   │   │   │   └── route.ts
│   │   │   │   ├── session/       # GET - Récupérer session
│   │   │   │   │   └── [sessionId]/
│   │   │   │   │       └── route.ts
│   │   │   │   └── calculate/     # POST - Calculer score
│   │   │   │       └── route.ts
│   │   │   └── health/             # GET - Health check
│   │   │       └── route.ts
│   │   │
│   │   └── error.tsx               # Error boundary global
│   │   └── not-found.tsx           # 404 page
│   │   └── loading.tsx             # Loading global
│   │
│   ├── components/                 # Composants React réutilisables
│   │   ├── ui/                     # Composants UI de base
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   ├── Timer.tsx
│   │   │   └── Modal.tsx
│   │   │
│   │   ├── test/                   # Composants spécifiques test
│   │   │   ├── TestContainer.tsx   # Container principal test
│   │   │   ├── MatrixQuestion.tsx  # Affichage question matrice
│   │   │   ├── AnswerGrid.tsx      # Grille de réponses
│   │   │   ├── AnswerOption.tsx    # Option de réponse
│   │   │   ├── TestNavigation.tsx  # Navigation entre questions
│   │   │   └── TestProgress.tsx    # Barre de progression
│   │   │
│   │   ├── results/                # Composants résultats
│   │   │   ├── ResultsSummary.tsx  # Résumé score
│   │   │   ├── ResultsChart.tsx    # Graphique résultats
│   │   │   ├── ResultsDetails.tsx  # Détails par question
│   │   │   └── ShareResults.tsx    # Partage résultats
│   │   │
│   │   ├── layout/                 # Composants layout
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── Navigation.tsx
│   │   │
│   │   └── providers/              # Context Providers
│   │       └── TestProvider.tsx    # Context test session
│   │
│   ├── lib/                        # Utilitaires et logique métier
│   │   ├── data/                   # Gestion données
│   │   │   ├── questions.ts        # Chargement questions JSON
│   │   │   ├── sessions.ts         # Gestion sessions (in-memory pour MVP)
│   │   │   └── results.ts          # Calcul scores
│   │   │
│   │   ├── validation/             # Schémas Zod
│   │   │   ├── test.schema.ts      # Schémas validation test
│   │   │   └── session.schema.ts   # Schémas validation session
│   │   │
│   │   ├── utils/                  # Utilitaires généraux
│   │   │   ├── format.ts           # Formatage données
│   │   │   ├── date.ts             # Utilitaires dates
│   │   │   └── constants.ts        # Constantes app
│   │   │
│   │   └── types/                  # Types TypeScript
│   │       ├── test.types.ts       # Types test/questions
│   │       ├── session.types.ts    # Types session
│   │       └── api.types.ts        # Types API
│   │
│   ├── hooks/                      # Custom React Hooks
│   │   ├── useTestSession.ts       # Hook gestion session test
│   │   ├── useTimer.ts             # Hook timer
│   │   └── useLocalStorage.ts      # Hook localStorage
│   │
│   └── styles/                     # Styles additionnels
│       └── components.css           # Styles composants spécifiques
│
├── data/                           # Données JSON (MVP)
│   ├── questions/
│   │   ├── set-a.json              # Série A (facile)
│   │   ├── set-b.json              # Série B (moyen)
│   │   ├── set-c.json              # Série C (difficile)
│   │   └── set-d.json              # Série D (très difficile)
│   └── scoring/
│       └── norms.json              # Normes de scoring
│
├── .env.local                      # Variables d'environnement (gitignored)
├── .env.example                    # Exemple variables env
├── .eslintrc.json                  # Configuration ESLint
├── .prettierrc                     # Configuration Prettier
├── .gitignore
├── next.config.js                  # Configuration Next.js
├── tailwind.config.ts              # Configuration Tailwind
├── postcss.config.js               # Configuration PostCSS
├── tsconfig.json                   # Configuration TypeScript (strict)
├── package.json
├── package-lock.json
└── README.md                       # Documentation projet
```

## 📋 Tableau Récapitulatif des Fichiers Clés

| Chemin du Fichier | Rôle/Responsabilité | Type | Dépendances Principales |
|-------------------|---------------------|------|------------------------|
| `src/app/layout.tsx` | Layout racine de l'application, définit la structure HTML de base et les métadonnées SEO | Page (Server Component) | React, Next.js Metadata API |
| `src/app/page.tsx` | Page d'accueil avec présentation du test et CTA | Page (Server Component) | Next.js Link, composants layout |
| `src/app/test/page.tsx` | Page de démarrage du test avec instructions | Page (Server Component) | Composants test, API route `/api/test/start` |
| `src/app/test/[sessionId]/page.tsx` | Page principale du test en cours avec affichage des questions | Page (Client Component) | `useTestSession`, `TestContainer`, `MatrixQuestion` |
| `src/app/test/resultats/[sessionId]/page.tsx` | Page de résultats détaillés avec score et analyse | Page (Server Component) | API route `/api/test/calculate`, composants results |
| `src/app/api/test/start/route.ts` | Route handler pour initialiser une nouvelle session de test | API (Route Handler) | `lib/data/questions`, `lib/data/sessions`, `lib/validation/test.schema` |
| `src/app/api/test/submit/route.ts` | Route handler pour enregistrer une réponse utilisateur | API (Route Handler) | `lib/data/sessions`, `lib/validation/session.schema` |
| `src/app/api/test/calculate/route.ts` | Route handler pour calculer le score final et les statistiques | API (Route Handler) | `lib/data/results`, `lib/data/sessions`, `data/scoring/norms.json` |
| `src/components/test/TestContainer.tsx` | Container principal gérant l'état du test et la logique de navigation | Component (Client) | `useTestSession`, `TestProvider`, `MatrixQuestion`, `TestNavigation` |
| `src/components/test/MatrixQuestion.tsx` | Composant d'affichage d'une question matrice avec image | Component (Client) | Next.js Image, `AnswerGrid` |
| `src/components/results/ResultsSummary.tsx` | Affichage du résumé des résultats (score, percentile, interprétation) | Component (Client) | `lib/data/results`, `ResultsChart` |
| `src/lib/data/questions.ts` | Fonction de chargement et validation des questions depuis JSON | Lib | `fs/promises`, `lib/validation/test.schema`, `lib/types/test.types` |
| `src/lib/data/sessions.ts` | Gestion des sessions de test (in-memory pour MVP, prêt pour DB) | Lib | `lib/types/session.types`, `lib/validation/session.schema` |
| `src/lib/data/results.ts` | Calcul des scores, percentiles et interprétations | Lib | `data/scoring/norms.json`, `lib/types/test.types` |
| `src/lib/validation/test.schema.ts` | Schémas Zod pour validation des questions et réponses | Lib | `zod`, `lib/types/test.types` |
| `src/lib/validation/session.schema.ts` | Schémas Zod pour validation des sessions et réponses utilisateur | Lib | `zod`, `lib/types/session.types` |
| `src/lib/types/test.types.ts` | Types TypeScript pour questions, matrices, réponses | Lib | TypeScript |
| `src/lib/types/session.types.ts` | Types TypeScript pour sessions, état de test | Lib | TypeScript |
| `src/hooks/useTestSession.ts` | Hook personnalisé pour gérer l'état de la session de test | Hook | `useState`, `useEffect`, `useContext`, `TestProvider` |
| `src/hooks/useTimer.ts` | Hook pour gérer le timer du test avec pause/reprise | Hook | `useState`, `useEffect`, `useRef` |
| `src/components/providers/TestProvider.tsx` | Context Provider pour partager l'état du test entre composants | Component (Client) | React Context API, `useTestSession` |
| `data/questions/set-*.json` | Fichiers JSON contenant les questions par série de difficulté | Data | Format JSON structuré |
| `data/scoring/norms.json` | Fichier JSON contenant les normes de scoring par âge/groupe | Data | Format JSON structuré |
| `tailwind.config.ts` | Configuration Tailwind CSS avec thème personnalisé | Config | Tailwind CSS, PostCSS |
| `tsconfig.json` | Configuration TypeScript en mode strict | Config | TypeScript |
| `next.config.js` | Configuration Next.js (optimisations, images, etc.) | Config | Next.js |

## 🔄 Schéma du Flux de Données Utilisateur

### 1. **Démarrage du Test**
```
Utilisateur → Page /test
    ↓
Clic "Commencer le test"
    ↓
POST /api/test/start
    ↓
API Handler :
  - Charge questions depuis data/questions/*.json
  - Crée session unique (UUID)
  - Stocke session en mémoire (ou DB future)
  - Retourne { sessionId, questions, config }
    ↓
Redirection → /test/[sessionId]
    ↓
Page Client Component charge :
  - TestProvider initialise le contexte
  - useTestSession récupère les données
  - TestContainer affiche première question
```

### 2. **Réponse à une Question**
```
Utilisateur sélectionne une réponse
    ↓
AnswerOption onClick
    ↓
TestContainer.handleAnswer()
    ↓
POST /api/test/submit
    Body: { sessionId, questionId, answer, timestamp }
    ↓
API Handler :
  - Valide avec Zod schema
  - Met à jour session en mémoire
  - Retourne { success, currentQuestion, progress }
    ↓
useTestSession met à jour l'état local
    ↓
UI se met à jour :
  - Barre de progression
  - Navigation vers question suivante
  - Timer continue
```

### 3. **Finalisation du Test**
```
Utilisateur répond à toutes les questions OU temps écoulé
    ↓
TestContainer détecte fin du test
    ↓
POST /api/test/calculate
    Body: { sessionId }
    ↓
API Handler :
  - Récupère toutes les réponses de la session
  - Compare avec bonnes réponses
  - Calcule score brut
  - Charge norms.json
  - Calcule percentile et QI estimé
  - Génère interprétation
  - Retourne { score, percentile, iq, interpretation, details }
    ↓
Redirection → /test/resultats/[sessionId]
    ↓
Page Server Component :
  - Fetch résultats depuis API (ou cache)
  - Affiche ResultsSummary, ResultsChart, ResultsDetails
```

### 4. **Récupération d'une Session Existante**
```
Utilisateur revient avec sessionId (URL ou localStorage)
    ↓
GET /api/test/session/[sessionId]
    ↓
API Handler :
  - Récupère session depuis store
  - Retourne { session, currentQuestion, progress, isCompleted }
    ↓
Si isCompleted → Redirection résultats
Si en cours → Reprise du test
```

## 🛠️ Commandes de Setup et Développement

### Setup Local (Installation + Configuration)

```bash
# 1. Créer le projet Next.js avec TypeScript
npx create-next-app@latest test-qi --typescript --tailwind --app --no-src-dir=false

# 2. Installer les dépendances principales
npm install zod
npm install -D @types/node
npm install -D eslint-config-next
npm install -D prettier eslint-config-prettier

# 3. Configuration initiale
# - Créer les dossiers selon l'arborescence
# - Configurer tsconfig.json (strict mode)
# - Configurer .eslintrc.json
# - Configurer .prettierrc
# - Créer .env.example

# 4. Vérifier la configuration
npm run build  # Test du build
```

### Développement (Dev Server)

```bash
# Démarrer le serveur de développement
npm run dev

# Le serveur sera accessible sur http://localhost:3000

# Commandes utiles pendant le dev :
npm run lint        # Vérifier le code avec ESLint
npm run lint:fix    # Corriger automatiquement les erreurs ESLint
npm run type-check  # Vérifier les types TypeScript (si script ajouté)
```

### Build et Déploiement Vercel

```bash
# 1. Build de production local (test)
npm run build

# 2. Démarrer le serveur de production local
npm start

# 3. Déploiement sur Vercel

# Option A : Via CLI Vercel
npm install -g vercel
vercel login
vercel                    # Premier déploiement
vercel --prod            # Déploiement production

# Option B : Via GitHub Integration
# - Connecter le repo GitHub à Vercel
# - Vercel détecte automatiquement Next.js
# - Déploiements automatiques sur push

# 4. Variables d'environnement (si nécessaire)
# Configurer dans Vercel Dashboard → Settings → Environment Variables
```

### Scripts package.json Recommandés

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "lint:fix": "next lint --fix",
    "type-check": "tsc --noEmit",
    "format": "prettier --write .",
    "format:check": "prettier --check ."
  }
}
```

## ⚡ Considérations de Performance

### 1. **Optimisation des Images**
- Utiliser `next/image` pour toutes les images de matrices
- Précharger les images des questions suivantes
- Utiliser des formats modernes (WebP, AVIF) avec fallback
- Lazy loading pour les images non critiques

### 2. **Code Splitting et Lazy Loading**
- Composants de résultats chargés dynamiquement : `dynamic(() => import('@/components/results/ResultsChart'))`
- Routes API optimisées avec streaming si nécessaire
- Séparation Client/Server Components pour réduire le bundle initial

### 3. **Caching et State Management**
- Utiliser React Server Components pour les données statiques
- Cache des questions en mémoire côté serveur (avec invalidation)
- localStorage pour persister la session côté client (reprise)
- ISR (Incremental Static Regeneration) pour les pages publiques

### 4. **Optimisation des Données**
- Charger uniquement les questions nécessaires (pagination si beaucoup)
- Compression JSON des données de questions
- Préchargement des normes de scoring au démarrage

### 5. **Performance Runtime**
- Debounce sur les soumissions de réponses
- Optimistic UI updates pour meilleure UX
- Web Workers pour calculs lourds (scoring) si nécessaire
- Memoization des composants avec `React.memo` et `useMemo`

### 6. **Vercel-Specific Optimizations**
- Edge Functions pour routes API légères (si applicable)
- Utiliser Vercel Analytics pour monitoring
- Optimisation automatique via Next.js Image Optimization API

## 🔍 Considérations SEO

### 1. **Métadonnées et Metadata API**
- Utiliser `generateMetadata` dans les pages Server Components
- Métadonnées dynamiques pour chaque page
- Open Graph et Twitter Cards configurés
- Schema.org structured data pour les tests

### 2. **Fichiers SEO Essentiels**
- `robots.txt` : Autoriser l'indexation des pages publiques, bloquer `/api/*`
- `sitemap.ts` : Génération dynamique du sitemap
- `opengraph-image.png` : Image OG par défaut
- Favicon et app icons configurés

### 3. **Structure Sémantique**
- Utiliser les balises HTML5 sémantiques (`<main>`, `<article>`, `<section>`)
- Hiérarchie des titres cohérente (H1 → H2 → H3)
- Alt text descriptif pour toutes les images de matrices

### 4. **Performance Core Web Vitals**
- LCP (Largest Contentful Paint) : Optimiser le chargement initial
- FID/INP (First Input Delay / Interaction to Next Paint) : Interactions fluides
- CLS (Cumulative Layout Shift) : Éviter les décalages de layout

### 5. **Accessibilité (A11y)**
- ARIA labels pour les composants interactifs
- Navigation au clavier fonctionnelle
- Contraste de couleurs conforme WCAG AA
- Screen reader friendly

### 6. **Contenu et Indexation**
- Pages publiques (accueil, à propos) optimisées pour SEO
- Pages de résultats : `noindex` si données personnelles
- Blog/articles sur les tests de QI pour contenu SEO (future évolution)

## 🚀 Évolutivité et Migration Future

### Migration Base de Données
- Abstraction de la couche données dans `lib/data/`
- Interface commune pour `sessions.ts` (actuellement in-memory)
- Migration vers Prisma + PostgreSQL ou Vercel Postgres
- Migration progressive sans breaking changes

### Authentification
- Intégration NextAuth.js ou Auth0
- Routes protégées avec middleware Next.js
- Stockage des résultats liés aux utilisateurs

### Analytics et Monitoring
- Vercel Analytics intégré
- Tracking des événements (démarrage test, complétion, abandon)
- Monitoring des performances API

### Fonctionnalités Futures
- Multiples types de tests (pas seulement matrices)
- Historique des résultats utilisateur
- Comparaison avec d'autres utilisateurs (anonymisée)
- Export PDF des résultats
- Mode pratique/tutoriel

