# Conversions Google Ads et GA4 via Google Tag Manager

Le site ne parle pas directement à Google pour les conversions : il signale chaque action
importante à Google Tag Manager (conteneur `GTM-TZPVKN3W`), qui transmet à Google Ads et à
Google Analytics 4. Code : `src/lib/conversions.ts`.

## Consentement (pas de fenêtre cookies)

Depuis le 25 novembre 2026, le site n'a plus de fenêtre ni de bandeau cookies : le suivi est
actif pour tous les visiteurs. `index.html` règle le Consent Mode sur « accordé »
(`ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage`) avant de charger
Tag Manager, et le site pousse chaque conversion dans `dataLayer` dès qu'elle survient.
Les balises GTM gardent leur vérification d'autorisation (colonne ci-dessous) : elle est
toujours satisfaite, aucun changement n'est à faire dans le conteneur.

## État du conteneur (depuis la version 6, novembre 2026)

| Balise                                | Déclencheur                                   | Consentement exigé  |
| ------------------------------------- | --------------------------------------------- | ------------------- |
| GA4 - Balise Google (`G-TK28FGXHXC`)  | Initialisation + `lhc_consentement`           | `analytics_storage` |
| GA4 - page_view (changement de page)  | Changement d'historique                       | `analytics_storage` |
| GA4 - Conversions du site             | Événements `conversion_*` (nom = `{{Event}}`, paramètres `formulaire`, `store`) | `analytics_storage` |
| Google Ads - PMS commencé / généré    | `conversion_pms_commence` / `conversion_pms_genere` | `ad_storage`  |

Dans GA4 (propriété 515170580), la mesure améliorée « changements de page basés sur
l'historique » est désactivée : c'est la balise page_view ci-dessus qui compte les pages
(site à page unique). Événements clés GA4 : `conversion_pms_genere`, `conversion_demo`,
`conversion_contact`, `conversion_inscription`.

## Événements envoyés par le site

| Événement (dataLayer)       | Quand                                                        | Détail envoyé                       |
| --------------------------- | ------------------------------------------------------------ | ----------------------------------- |
| `conversion_pms_commence`   | Choix du métier, 1re étape du PMS (1 fois par page)         |                                     |
| `conversion_pms_genere`     | Dossier PMS créé (1 fois par page)                           |                                     |
| `conversion_demo`           | Formulaire de démo envoyé (`/demander-demo`, `/application-pms`) | `page` : page du formulaire      |
| `conversion_contact`        | Formulaire de contact envoyé                                 | `formulaire` : `info` / `entreprise` |
| `conversion_inscription`    | Clic vers app.lockhaccp.fr (sauf les liens « Connexion »)    |                                     |
| `conversion_app`            | Clic vers l'App Store ou Google Play                         | `store` : `app_store` / `google_play` |
| `conversion_telephone`      | Clic sur un numéro de téléphone                              |                                     |
| `conversion_email`          | Clic sur une adresse e-mail                                  |                                     |

## Campagne « Application HACCP » (décembre 2026) : conversions à brancher

La page `/application-pms` a pour objectif la demande de démo (formulaire dans la page, code
promo de −15 % à vie remis à la fin de la démo). Pour que la campagne Google Ads dédiée à
l'application optimise sur cet objectif, trois événements du site doivent partir vers Google Ads.
Aucun n'y part tant que les lignes ci-dessous ne sont pas faites :

| Action de conversion Google Ads | Événement du site | Rôle dans la campagne |
| ------------------------------- | ----------------- | --------------------- |
| Démo demandée                   | `conversion_demo` | principale (objectif propre à la campagne, pour ne pas toucher aux campagnes PMS) |
| Inscription (clic)              | `conversion_inscription` | secondaire (observation) |
| Clic store                      | `conversion_app`  | secondaire (observation) |

Pour chacune : créer l'action de conversion dans Google Ads, puis dans Tag Manager une balise
« Suivi des conversions Google Ads » (ID `18490045299`, libellé de l'action) déclenchée par
l'événement personnalisé du même nom, consentement `ad_storage` exigé, et publier le conteneur.

`conversion_inscription` mesure le clic vers `app.lockhaccp.fr`, pas la création du compte :
celle-ci se passe dans l'application (autre dépôt) et sur les stores, où ce conteneur n'est pas
présent. La mesurer demande un marquage côté application.

## Mise en place

Seules les 2 conversions PMS partent vers Google Ads (les mêmes qu'avant : historique et
apprentissage conservés). Les autres événements arrivent dans Tag Manager mais ne sont
transmis à aucun outil tant qu'aucune balise ne les utilise (ex. Google Analytics 4 plus tard).

### 1. Tag Manager : importer les balises PMS

1. **Administration > Importer un conteneur**, choisir `docs/tag-manager/conversions-gtm.json`.
2. Espace de travail : **Existant** (Default Workspace), option **Fusionner > Renommer les
   éléments en conflit**, puis **Confirmer**.

Cela crée 2 balises « Suivi des conversions Google Ads » (PMS commencé, PMS généré), déjà
remplies (ID `18490045299` et libellés actuels) et leurs 2 déclencheurs. Pas de « Conversion Linker » : la balise Google du site fait déjà ce
travail.

### 2. Publier, dans cet ordre

1. **Publier le conteneur Tag Manager d'abord** (bouton « Envoyer »). Tant que l'ancien site est
   en ligne, ces balises ne se déclenchent jamais : il n'envoie pas encore ces événements.
2. **Puis mettre en ligne le site** (fusion de la branche). Les conversions PMS passent alors
   par Tag Manager sans trou ni double comptage.

### 3. Vérifier

Dans Tag Manager, **Prévisualiser** sur `https://lockhaccp.fr`, puis
lancer un PMS : l'événement `conversion_pms_commence` apparaît à gauche et la balise
« Google Ads - PMS commencé » dans « Balises déclenchées ».
