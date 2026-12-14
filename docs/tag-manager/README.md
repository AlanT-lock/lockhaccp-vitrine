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

## État du conteneur (version 8 publiée le 14/12/2026)

| Balise                                | Déclencheur                                   | Consentement exigé  |
| ------------------------------------- | --------------------------------------------- | ------------------- |
| GA4 - Balise Google (`G-TK28FGXHXC`)  | Initialisation + `lhc_consentement`           | `analytics_storage` |
| GA4 - page_view (changement de page)  | Changement d'historique                       | `analytics_storage` |
| GA4 - Conversions du site             | Événements `conversion_*` (nom = `{{Event}}`, paramètres `formulaire`, `store`) | `analytics_storage` |
| Google Ads - PMS commencé / généré    | `conversion_pms_commence` / `conversion_pms_genere` | `ad_storage`  |
| Google Ads - Démo, inscription, clic store (V7) | `conversion_demo` / `conversion_inscription` / `conversion_app` | `ad_storage` |
| Google Ads - Affichages générés (V8) | `conversion_affichages_genere` | `ad_storage` |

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

## Campagne « Application HACCP » (décembre 2026) : conversions créées, conteneur à publier

La page `/application-pms` a pour objectif la demande de démo (formulaire dans la page, code
promo de −15 % à vie remis à la fin de la démo). La campagne Google Ads dédiée à l'application
(« Application HACCP (réseau de recherche) », id `24606664308`, créée en pause le 08/12/2026)
optimise sur cet objectif. Trois événements du site partent vers Google Ads :

| Action de conversion Google Ads | Id | Libellé | Événement du site | Balise / déclencheur Tag Manager | Rôle |
| --- | --- | --- | --- | --- | --- |
| Démo demandée      | `7935671489` | `dE2RCMH5gsgdEPPm3vBE` | `conversion_demo`        | balise 19 / déclencheur 16 | principale (catégorie « Prise de rendez-vous ») |
| Inscription (clic) | `7935671492` | `WeLjCMT5gsgdEPPm3vBE` | `conversion_inscription` | balise 20 / déclencheur 17 | secondaire (observation) |
| Clic store         | `7935671495` | `cljWCMf5gsgdEPPm3vBE` | `conversion_app`         | balise 21 / déclencheur 18 | secondaire (observation) |

Les balises sont du même type que les balises PMS (« Suivi des conversions Google Ads », ID
`18490045299`, consentement `ad_storage` exigé). Elles ont été créées dans l'espace de travail
par défaut le 08/12/2026 et **ne sont pas publiées** : tant que le conteneur n'est pas publié
(« Envoyer » dans Tag Manager), aucune de ces trois conversions ne remonte dans Google Ads.

Pour que les campagnes PMS ne changent pas d'objectif :

- l'objectif de compte « Prise de rendez-vous » n'est pas utilisé pour les enchères
  (`biddable = false`) : les deux campagnes PMS, qui suivent les objectifs du compte, ne
  comptent donc pas les démos ;
- la campagne « Application HACCP » a ses propres objectifs (niveau campagne) : seule
  « Prise de rendez-vous » sert aux enchères ; envoi de formulaire, page vue, inscription et
  clic sortant y sont en observation.

`conversion_inscription` mesure le clic vers `app.lockhaccp.fr`, pas la création du compte :
celle-ci se passe dans l'application (autre dépôt) et sur les stores, où ce conteneur n'est pas
présent. La mesurer demande un marquage côté application.

## Campagne « Affichages obligatoires » (décembre 2026) : prête, en pause

Générateur `/affichages-obligatoires-restaurant`. Le site envoie `conversion_affichages_commence`
et `conversion_affichages_genere` (`QuestionnaireGenerateur.tsx`, 1 fois par page) ;
de même `conversion_duerp_commence` / `conversion_duerp_genere` pour le DUERP (pas encore de
balise Google Ads).

Choix du générateur (volumes Google Ads, France, 12 derniers mois, relevés le 14/12/2026) :
affichages en restauration ~2 000 recherches/mois (« tableau allergènes » 1 000 à 0,40 €,
« affichage obligatoire restaurant » 720 à 1,90 €) ; DUERP ~40 000/mois mais presque tout hors
métiers de bouche (« duerp restaurant » 110/mois à 2,70 €).

Mis en place le 14/12/2026 (AdCopilot puis Pampo) :

| Élément | Id | Détail |
| --- | --- | --- |
| Action de conversion « Affichages générés » | `7944972668` | libellé `XUrGCPzSuswdEPPm3vBE`, envoi de formulaire de prospect, **principale**, 1 par clic, 30 jours |
| Campagne « Affichages obligatoires (réseau de recherche) » | `24637169014` | **en pause**, 4 €/jour, Maximiser les clics plafonné à 1,20 €, France (présence), recherche Google seule, suffixe `utm_source=google&utm_medium=cpc&utm_campaign=affichages-recherche&utm_term={keyword}` |
| Groupe « Affichages obligatoires » | `205572260769` | 11 mots-clés (expression ; « affichage obligatoire » en exact), annonce `834653951028` |
| Groupe « Tableau des allergènes » | `205572261729` | 6 mots-clés (expression), annonce `834653951031` |
| Mots-clés exclus (campagne, expression) | | panneau, acheter, achat, prix, tarif, cadre, vitrine, plexiglas, location, bureau, entreprise, btp, chantier, pharmacie, coiffure, crèche, école, formation, emploi |
| Tag Manager : déclencheur 22 « Conversion - Affichages générés » et balise 23 « Google Ads - Affichages générés » | | consentement `ad_storage` ; **version 8 publiée** le 14/12/2026 |

« Affichages générés » est dans la même catégorie que « PMS généré » (objectif de compte
« Envoi de formulaire de prospect ») : les campagnes PMS comptent donc aussi un pack d'affiches
généré comme résultat. C'est voulu : les deux arrivent comme prospect dans Closera.

Reste à faire : activer la campagne une fois les annonces approuvées ; après 15 à 30 conversions,
passer en Maximiser les conversions ; affiner les exclusions avec les premières recherches.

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
