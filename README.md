# EtuBibliothèque

Application web destinée au personnel d'une bibliothèque. Elle permet de créer un compte, de se connecter et de gérer les étudiants.

Projet réalisé dans le cadre de la formation Expert DevOps d'OpenClassrooms : corriger et compléter une application existante, puis la tester.

## Fonctionnalités

- Création d'un compte agent
- Connexion sécurisée par un jeton JWT, valable une heure
- Ajout, liste, consultation, modification et suppression des étudiants
- Accès aux pages et aux API des étudiants réservé aux agents connectés

## Technologies

| Partie | Technologies |
|---|---|
| Back-end | Java 21, Spring Boot 3.5, Maven |
| Front-end | Angular 19, TypeScript |
| Base de données | MySQL, avec Docker |
| Tests | JUnit, Mockito, Testcontainers, Jest, Cypress |

## Structure du dépôt

```
etubibliotheque/
├── backend/        API Spring Boot
├── frontend/       application Angular
├── reports/        résultats des tests et de la couverture
├── test-plan.md    plan de test
└── README.md
```

## Prérequis

- JDK 21
- Maven 3.9.3 ou plus
- Node.js 22
- Docker Desktop, démarré

## Lancer l'application

Les commandes sont prévues pour un terminal Bash (Git Bash sous Windows).

### 1. Définir la clé secrète

Le back-end signe les jetons JWT avec une clé lue dans la variable d'environnement `JWT_SECRET`. Sans elle, il ne démarre pas. La clé n'est pas enregistrée dans le dépôt, pour des raisons de sécurité.

```bash
export JWT_SECRET=$(openssl rand -base64 32)
```

Cette commande crée une clé aléatoire, valable dans le terminal ouvert.

### 2. Démarrer le back-end

Dans le même terminal, depuis la racine du dépôt :

```bash
cd backend
mvn spring-boot:run
```

La base de données MySQL démarre automatiquement avec Docker. L'API est disponible sur `http://localhost:8080`.

### 3. Démarrer le front-end

Dans un second terminal, depuis la racine du dépôt :

```bash
cd frontend
npm install
npm start
```

Ouvrir `http://localhost:4200/register` pour créer un compte, puis se connecter.

## API

| Méthode | Adresse | Rôle | Jeton requis |
|---|---|---|---|
| POST | `/api/register` | Créer un compte | Non |
| POST | `/api/login` | Se connecter et recevoir un jeton | Non |
| GET | `/api/students` | Lister les étudiants | Oui |
| GET | `/api/students/{id}` | Consulter un étudiant | Oui |
| POST | `/api/students` | Ajouter un étudiant | Oui |
| PUT | `/api/students/{id}` | Modifier un étudiant | Oui |
| DELETE | `/api/students/{id}` | Supprimer un étudiant | Oui |

Le jeton est envoyé dans l'en-tête `Authorization: Bearer <jeton>`.

## Tests

| Partie | Tests réussis | Lignes couvertes |
|---|---|---|
| Back-end (JUnit, Mockito) | 24 | 87 % |
| Front-end (Jest) | 16 | 81 % |
| Parcours utilisateur (Cypress) | 7 | 81,89 % |

Les tests du back-end nécessitent Docker et la variable `JWT_SECRET`.

Les commandes et les captures d'écran se trouvent dans les [rapports de tests](reports/test-reports.md). Les cas testés sont décrits dans le [plan de test](test-plan.md).
