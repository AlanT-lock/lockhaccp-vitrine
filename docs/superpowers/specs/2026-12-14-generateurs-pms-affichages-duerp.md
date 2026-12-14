# Générateurs du site : PMS, affichages obligatoires, DUERP

Spécification du 14/12/2026, issue de l'analyse du générateur de PMS actuel et des décisions d'Alan.
À réaliser depuis la session locale du projet `lockhaccp` (référentiel maître, application mobile,
logo, accès Supabase `ndoxvlikhmmixvhuqczs` et Closera), puis synchroniser vers ce dépôt.

## 1. Objectif

Trois générateurs gratuits, chacun avec sa campagne, pour attirer des prospects, en particulier
des restaurateurs qui ouvrent leur établissement :

| Générateur | Adresse | Livrable |
| --- | --- | --- |
| PMS | `/plan-de-maitrise-sanitaire` (existe) | PMS + fiches de relevé, **sans les affiches** |
| Affichages obligatoires | `/affichages-obligatoires-restaurant` | page de référence + pack d'affiches personnalisé + checklist « kit d'ouverture » |
| DUERP | `/duerp-restaurant` | DUERP complet + plan d'actions + affiche « Consulter le DUERP » |

## 2. Décisions d'Alan

1. Le travail se fait dans la session locale `lockhaccp`. Le référentiel PMS y reste la version de
   référence. Les référentiels des affichages et du DUERP sont créés au même endroit et synchronisés
   de la même façon (fichiers `genere/`, en-tête « FICHIER GÉNÉRÉ »).
2. Les fonctions Edge sont déployées par la session qui a accès au projet Supabase.
3. Le tableau des allergènes passe dans les affichages ; la procédure allergènes reste dans le PMS
   (ligne CCP). L'affiche de lavage des mains reste dans les deux.
4. Mélange « page de référence + mini-générateur » validé, avec la checklist des documents
   d'ouverture.
5. Les affiches portent une mention LockHACCP discrète, avec le **nouveau logo en dégradé de bleu**
   (celui de l'application). Cela remplace la règle « aucune marque » du 30/09/2026.
6. Design : toutes les affiches dans **une seule gamme de couleurs** (on abandonne la distinction
   tons chauds pour les clients / bleus pour le personnel). Elles doivent être nettement plus
   agréables : ce sont des clients qui les voient.
7. DUERP : les **9 métiers** du PMS dès le départ.
8. Alan relit et valide le contenu du DUERP (risques, cotations) avant la mise en ligne.
9. On garde dans le PMS l'effectif et la formation en hygiène, pour qualifier le prospect dans Closera.
10. Adresses : `/affichages-obligatoires-restaurant` et `/duerp-restaurant`.
11. Ordre : lot 1 séparation PMS / affichages, lot 2 PMS complété, lot 3 DUERP.

## 3. Socle commun aux trois générateurs

### 3.1 Moteur

Réutiliser l'existant (`moteur.ts` : conditions, questions visibles, gabarits ; rendu pdfmake ;
quotas ; enregistrement ; e-mail Resend ; envoi Closera) et le rendre générique :
- un référentiel par générateur : `{ id: "pms" | "affichages" | "duerp", version, questions, elements }` ;
- un questionnaire React générique (étapes, contrôle, récapitulatif) paramétré par le référentiel ;
- une fonction Edge par générateur (`generer-pms`, `generer-affichages`, `generer-duerp`) qui
  partagent `_shared/generateurs/` (traitement, quotas, provenance, Closera, e-mail).

### 3.2 Profil conservé dans le navigateur

Ce qui est commun à tous les générateurs est rangé dans **un profil partagé** (`localStorage`,
clé `lockhaccp-profil`), distinct du brouillon propre à chaque générateur :
- `metier` ;
- `coordonnees.nom`, `.adresse`, `.code_postal`, `.ville`, `.telephone`, `.email` ;
- `personnel.effectif`, `personnel.formation_hygiene` ;
- les réponses communes au PMS et aux affichages (viandes servies, alcool, modes de vente).

Au démarrage d'un générateur, les questions déjà répondues sont pré-remplies (et modifiables). Le
consentement n'est **pas** repris automatiquement : il est redemandé à chaque envoi (RGPD).
Le brouillon PMS actuel (`lockhaccp-pms-brouillon`) est migré vers le profil au premier chargement.

### 3.3 Un seul prospect par personne dans Closera

- Clé de rapprochement : e-mail normalisé (minuscules, sans espaces), puis téléphone normalisé
  (format E.164) si l'e-mail diffère.
- Si le prospect existe : **ne pas en créer un second**. Ajouter une ligne datée à la note
  (« [14/12/2026] DUERP généré sur lockhaccp.fr… »), ajouter le générateur à la liste des sources,
  compléter les champs vides sans écraser ceux renseignés par un commercial.
- À vérifier en premier : le comportement actuel de `POST /api/extension/leads` de Closera face à un
  e-mail déjà connu. S'il crée un doublon, ajouter le rapprochement **dans Closera** (c'est le seul
  endroit qui voit aussi les prospects venus d'ailleurs). En complément, conserver le
  `closera_lead_id` dans une table `generateur_demandes` (ou `pms_demandes` élargie) pour le réutiliser.
- Le champ `source` devient `pms`, `affichages` ou `duerp` ; la note de synthèse indique tous les
  générateurs utilisés.

### 3.4 Page de fin de chaque générateur

De haut en bas :
1. confirmation et téléchargement (comme le PMS aujourd'hui) ;
2. **les deux autres générateurs proposés sous forme de cartes** (titre, une phrase, bouton ;
   mention « vos informations sont déjà remplies ») ;
3. la présentation de l'application, comme sur la page de fin du PMS (`PageFin.tsx`).

## 4. Lot 1 — PMS recentré

### 4.1 Contenu retiré

Toutes les affiches sortent du dossier PMS (dossier « Affichages » du zip, `affiches.ts`), sauf le
lavage des mains, qui passe dans les fiches d'hygiène du personnel.

### 4.2 Questions

| Question | Décision |
| --- | --- |
| `activite.alcool` | retirée du PMS, déplacée dans les affichages |
| `prep.viande_bovine` | retirée du PMS (ne sert qu'aux affiches), déplacée |
| `prep.autres_viandes_types` | retirée du PMS, déplacée |
| `prep.produits_viande_achetes` | retirée du PMS, déplacée |
| `prep.fait_maison` | déjà inutilisée : retirée du PMS, utilisée par les affichages (logo « fait maison ») |
| `prep.autres_viandes_crues`, `prep.fruits_legumes_vrac` | gardées (tableau CCP) |
| `personnel.effectif`, `personnel.formation_hygiene` | gardées (Closera) |
| `coordonnees.telephone` | gardée ; texte d'aide sans « affiches » |

Mettre à jour les textes qui parlent d'affiches (sous-titre de l'étape 6, aides, e-mail, note
Closera « x affiches », page de présentation, encart du blog).

### 4.3 Application mobile

Le générateur de PMS de l'application partage le référentiel. Décider avec Alan si l'application
garde les affiches (option la plus sûre : un indicateur dans le référentiel, affiches incluses pour
l'application, exclues pour le site).

## 5. Lot 1 — Générateur d'affichages obligatoires

### 5.1 Page de référence

`/affichages-obligatoires-restaurant` : liste complète par public (clients, salariés), pour chaque
affichage, qui est concerné, où l'afficher, le texte de loi et le lien Légifrance ou EUR-Lex.
La page fait aussi office de cible SEO.
Mini-générateur intégré à la page (2 minutes), e-mail obligatoire pour recevoir le pack.

### 5.2 Questions (sauf celles du profil déjà remplies)

- métier, salariés (oui / nombre), alcool (sur place / à emporter), licence ;
- viandes servies (bœuf, porc, volaille, agneau, préparations achetées) et leurs origines ;
- **plats et allergènes** : l'utilisateur saisit ses plats et coche les 14 allergènes ; le tableau
  sort pré-rempli (sinon tableau vierge) ;
- « fait maison », paiement (minimum carte bancaire, chèques refusés), terrasse ;
- pour les salariés : convention collective (liste des IDCC les plus courants : HCR 1979,
  restauration rapide 1501, boulangerie 843, boucherie 992…), horaires collectifs ;
- inspection du travail et service de santé au travail : champs facultatifs, sinon laissés à
  compléter à la main.

### 5.3 Affichages à couvrir

Chaque élément est vérifié sur Légifrance avant intégration (texte, champ d'application, modèle
officiel éventuel), comme pour les affiches actuelles. Statut « à relire » tant qu'il n'est pas vérifié.

Clients :
- tableau des allergènes (existe) ;
- origine des viandes (existe) ;
- protection des mineurs, alcool (existe, modèle officiel) ;
- prix : carte affichée à l'extérieur pendant le service, prix des boissons, « service compris » ;
- interdiction de fumer et de vapoter (signalisation) ;
- licence de débit de boissons ;
- médiateur de la consommation ;
- restrictions de paiement ;
- logo « fait maison » (si utilisé) ;
- eau du robinet gratuite (à vérifier) ;
- affiches de commerce existantes : prix, viande bovine, produits de la pêche, fruits et légumes,
  EGalim (restauration collective).

Salariés (si effectif > 0) :
- inspection du travail, service de santé au travail, convention collective (existent) ;
- horaires collectifs, repos hebdomadaire, congés payés ;
- harcèlement moral et sexuel ;
- lutte contre les discriminations ;
- égalité de rémunération femmes-hommes ;
- consignes de sécurité incendie et numéros d'urgence ;
- interdiction de fumer ;
- modalités d'accès au DUERP (renvoie vers le générateur de DUERP) ;
- lavage des mains (recommandation).

### 5.4 Checklist « kit d'ouverture » (PDF)

Documents à tenir, non affichés, cochables : registre unique du personnel, déclaration d'activité à
la DDPP (Cerfa 13984), attestation de formation en hygiène, permis d'exploitation et licence,
registre de sécurité incendie, registre public d'accessibilité, DUERP, PMS, contrats d'entretien
(hotte, extincteurs), etc. Chaque ligne : pour qui, où l'obtenir, lien officiel, et l'outil
LockHACCP correspondant quand il existe.

### 5.5 Design des affiches

- Une seule gamme de couleurs pour toutes les affiches, accueillante pour des clients
  (couleur principale tirée du dégradé de bleu du nouveau logo, fond clair, accents doux).
- Typographie lisible à 2 m, titres courts, pictogrammes, beaucoup de blanc ; pas de pavés de texte.
- Pied de page discret : nouveau logo LockHACCP + « lockhaccp.fr ».
- Les modèles officiels (alcool) restent reproduits tels quels ; on n'ajoute la mention qu'en marge.
- Formats : A4 portrait par défaut, A3 lisible ; tableau des allergènes en paysage.

## 6. Lot 2 — PMS complété

Ajouts au dossier (avec 3 à 4 questions de plus : responsable hygiène, prestataire nuisibles
oui/non, origine de l'eau) :
- page de garde, sommaire, présentation de l'établissement ;
- procédure de traçabilité, retrait et rappel de produits, fiche de non-conformité, procédure TIAC ;
- plan de lutte contre les nuisibles et fiche de suivi ;
- fiches de relevé : cuisson à cœur, remise en température et maintien au chaud, décongélation,
  étiquetage des préparations (DLC secondaire), formation du personnel, liste des fournisseurs,
  vérification des thermomètres ;
- un PDF unique « classeur » prêt à imprimer, en plus du zip.

## 7. Lot 3 — Générateur de DUERP

### 7.1 Cadre

- Code du travail, art. L4121-3, R4121-1 à R4121-4 (à vérifier et citer) ; loi du 2 août 2021.
- Obligatoire dès le premier salarié. À 0 salarié : le générateur le dit et permet quand même de le
  préparer pour la première embauche.
- Le DUERP **n'est pas affiché** : il est tenu à disposition des salariés ; ce sont les modalités
  pour le consulter qui sont affichées. Mise à jour annuelle à partir de 11 salariés, et à chaque
  changement important. Liste d'actions de prévention sous 50 salariés. Conservation 40 ans.

### 7.2 Questionnaire

- profil (pré-rempli), effectif, horaires (nuit, coupures, week-end), travail seul ;
- unités de travail proposées selon le métier (cuisine, plonge, salle, bar, réserve / cave,
  chambre froide, laboratoire, magasin / vente, livraison, bureau), modifiables ;
- équipements : gaz, friteuse, four, trancheuse, hachoir, scie, batteur / pétrin, lave-vaisselle,
  chambre froide, escaliers / cave, monte-charge, véhicule ou deux-roues ;
- mesures déjà en place : extincteurs et formation, SST, trousse de secours, EPI (gants
  anti-coupure, chaussures, gants thermiques), tapis anti-dérapants, aspiration, accueil sécurité
  des nouveaux, protocole produits chimiques, etc.

### 7.3 Bibliothèque de risques (à faire valider par Alan)

Pour chaque unité × métier : chutes de plain-pied et de hauteur, coupures, brûlures, manutention
et TMS, produits chimiques, froid, bruit, électricité, incendie et explosion (gaz, huile),
machines, risques psychosociaux (rush, horaires, agressions), risque routier (livraison), écran,
risque biologique. Pour chacun : situation, gravité (1 à 4), probabilité (1 à 4), priorité
calculée, mesures existantes (selon les réponses), actions proposées.

### 7.4 Livrables

- DUERP PDF : page de garde, méthode et cotation, une partie par unité de travail, synthèse des
  priorités ;
- plan d'actions (action, responsable, échéance, coût, fait le) ;
- affiche « Où consulter le document unique » ;
- fiche de mise à jour annuelle.

## 8. Campagnes et suivi

- Paramètres UTM : `duerp-recherche`, `affichages-recherche` (même format que le PMS).
- Événements de conversion distincts par générateur dans Tag Manager / Google Ads.
- Provenance jointe à chaque demande, comme pour le PMS (`src/lib/provenance.ts`).
