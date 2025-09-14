# Kanban Board Application

Une application Kanban complète construite avec Next.js, Prisma, Supabase et TypeScript, offrant toutes les fonctionnalités de Trello avec authentification en temps réel, collaboration et gestion de projets.

## 🚀 Fonctionnalités

### ✅ Fonctionnalités Principales

- **Tableaux Kanban** - Créez et gérez plusieurs tableaux de projet
- **Colonnes personnalisables** - Ajoutez, modifiez, supprimez et réorganisez les colonnes
- **Gestion des tâches** - Créez, éditez, assignez et déplacez les tâches par glisser-déposer
- **Système de tags** - Organisez les tâches avec des étiquettes colorées
- **Commentaires** - Collaborez avec des commentaires sur les tâches
- **Pièces jointes** - Ajoutez des fichiers aux tâches
- **Dates d'échéance** - Définissez et suivez les délais
- **Priorités** - Classez les tâches par priorité (Faible, Moyenne, Élevée, Urgente)

### 🔍 Fonctionnalités Avancées

- **Recherche et filtres** - Trouvez rapidement les tâches par titre, description ou tags
- **Filtres intelligents** - "Mes tâches", "Haute priorité", "Échéance aujourd'hui", "En retard"
- **Authentification** - Connexion sécurisée avec Supabase Auth
- **Collaboration en temps réel** - Mises à jour instantanées pour tous les membres
- **Système de notifications** - Restez informé des changements importants
- **Journal d'activité** - Suivez toutes les actions sur le tableau
- **Gestion des membres** - Invitez et gérez les membres du tableau
- **Rôles et permissions** - Admin, Membre, Observateur

## 🛠️ Technologies Utilisées

- **Frontend**: Next.js 14, React 19, TypeScript
- **Base de données**: PostgreSQL avec Prisma ORM
- **Authentification**: Supabase Auth
- **Temps réel**: Supabase Realtime
- **Styling**: Tailwind CSS, shadcn/ui
- **Drag & Drop**: @dnd-kit
- **Formulaires**: React Hook Form + Zod
- **État**: React Context + Hooks

## 📋 Prérequis

- Node.js 18+
- npm ou yarn
- Compte Supabase
- PostgreSQL (fourni par Supabase)

## 🚀 Installation et Configuration

### 1. Cloner le projet

\`\`\`bash
git clone <votre-repo>
cd kanban-board-app
npm install
\`\`\`

### 2. Configuration de Supabase

1. **Créer un projet Supabase**

   - Allez sur [supabase.com](https://supabase.com)
   - Créez un nouveau projet
   - Notez l'URL du projet et la clé anonyme

2. **Récupérer les informations de connexion**
   - Dans votre dashboard Supabase, allez dans `Settings > Database`
   - Copiez la chaîne de connexion PostgreSQL
   - Allez dans `Settings > API` pour les clés API

### 3. Configuration des variables d'environnement

Créez un fichier `.env` à la racine du projet :

\`\`\`env

# Database

DATABASE_URL="postgresql://postgres.your-project-ref:your-password@aws-0-eu-central-1.pooler.supabase.co:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.your-project-ref:your-password@aws-0-eu-central-1.pooler.supabase.co:5432/postgres"

# Supabase

NEXT_PUBLIC_SUPABASE_URL="https://your-project-ref.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhrd2VmdGJuZHlqdmVyYWZwd2Z1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NzgwMDU0NCwiZXhwIjoyMDczMzc2NTQ0fQ.CrovgFJrb7BCibD3TxtTicKil-xn2i1bmpKeFrCWuWk"

# Auth

NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3000"

# Development

NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL="http://localhost:3000/auth/callback"
\`\`\`

**⚠️ Remplacez les valeurs suivantes :**

- `your-project-ref` : Référence de votre projet Supabase
- `your-password` : Mot de passe de votre base de données
- `your-anon-key` : Clé anonyme de Supabase
- `your-service-role-key` : Clé de service de Supabase
- `your-nextauth-secret` : Générez avec `openssl rand -base64 32`

### 4. Configuration de la base de données

\`\`\`bash

# Générer le client Prisma

npm run db:generate

# Appliquer les migrations

npm run db:migrate

# Peupler la base de données avec des données d'exemple

npm run db:seed
\`\`\`

### 5. Configuration de l'authentification Supabase

Dans votre dashboard Supabase :

1. **Allez dans Authentication > Settings**
2. **Configurez les URLs de redirection :**

   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/auth/callback`

3. **Activez l'authentification par email :**
   - Activez "Enable email confirmations" si souhaité
   - Configurez les templates d'email si nécessaire

### 6. Lancer l'application

\`\`\`bash

# Mode développement

npm run dev

# Ouvrir Prisma Studio (optionnel)

npm run db:studio
\`\`\`

L'application sera disponible sur [http://localhost:3000](http://localhost:3000)

## 📚 Scripts Disponibles

\`\`\`bash

# Développement

npm run dev # Lancer en mode développement
npm run build # Construire pour la production
npm run start # Lancer en mode production

# Base de données

npm run db:generate # Générer le client Prisma
npm run db:push # Pousser le schéma vers la DB (dev)
npm run db:migrate # Créer et appliquer les migrations
npm run db:seed # Peupler la base de données
npm run db:studio # Ouvrir Prisma Studio
npm run db:reset # Réinitialiser la base de données

# Autres

npm run lint # Linter le code
\`\`\`

## 🗄️ Structure de la Base de Données

### Tables Principales

- **profiles** - Profils utilisateurs (étend auth.users de Supabase)
- **boards** - Tableaux Kanban
- **board_members** - Membres des tableaux (relation many-to-many)
- **columns** - Colonnes des tableaux
- **tasks** - Tâches individuelles
- **task_tags** - Étiquettes des tâches
- **task_comments** - Commentaires sur les tâches
- **task_attachments** - Pièces jointes
- **task_watchers** - Observateurs de tâches
- **activities** - Journal d'activité
- **notifications** - Notifications utilisateur

### Sécurité

- **Row Level Security (RLS)** activé sur toutes les tables
- **Politiques de sécurité** pour contrôler l'accès aux données
- **Authentification** requise pour toutes les opérations

## 🔧 Développement

### Ajouter de nouvelles fonctionnalités

1. **Modifier le schéma Prisma** (`prisma/schema.prisma`)
2. **Créer une migration** : `npm run db:migrate`
3. **Mettre à jour les types TypeScript** : `npm run db:generate`
4. **Implémenter la logique métier** dans les composants

### Structure du projet

\`\`\`
├── app/ # Pages Next.js (App Router)
├── components/ # Composants React réutilisables
├── lib/ # Utilitaires et configuration
├── prisma/ # Schéma et migrations Prisma
├── public/ # Assets statiques
└── types/ # Types TypeScript
\`\`\`

## 🚀 Déploiement

### Déploiement sur Vercel

1. **Connecter votre repo à Vercel**
2. **Configurer les variables d'environnement** dans Vercel
3. **Déployer** - Vercel détectera automatiquement Next.js

### Variables d'environnement pour la production

Assurez-vous de configurer toutes les variables d'environnement dans votre plateforme de déploiement, en remplaçant les URLs localhost par vos URLs de production.

## 🐛 Dépannage

### Problèmes courants

1. **Erreur de connexion à la base de données**

   - Vérifiez vos variables d'environnement
   - Assurez-vous que Supabase est accessible

2. **Erreur d'authentification**

   - Vérifiez les URLs de redirection dans Supabase
   - Confirmez que les clés API sont correctes

3. **Erreurs de migration Prisma**
   - Réinitialisez la base de données : `npm run db:reset`
   - Vérifiez que le schéma Prisma est valide

### Logs et débogage

- Utilisez `console.log("[v0] ...")` pour déboguer
- Consultez les logs Supabase dans le dashboard
- Utilisez Prisma Studio pour inspecter les données

## 📞 Support

Si vous rencontrez des problèmes :

1. Vérifiez cette documentation
2. Consultez les logs d'erreur
3. Vérifiez la configuration Supabase
4. Ouvrez un ticket de support si nécessaire

## 🎉 Fonctionnalités à venir

- [ ] Mode hors ligne
- [ ] Exportation de données
- [ ] Intégrations tierces (Slack, Discord)
- [ ] Rapports et analytics
- [ ] Templates de tableaux
- [ ] Mode sombre/clair
