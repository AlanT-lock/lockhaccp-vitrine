# Provenance des leads PMS dans Closera

Le site relève d'où vient chaque visiteur (Google Ads, recherche Google, autre site,
accès direct, page d'arrivée, campagne et mot-clé s'ils sont transmis) et le joint à la
demande de PMS (`src/lib/provenance.ts`, champ `provenance` du corps envoyé à `generer-pms`).

## État

| Élément | Où | État |
| --- | --- | --- |
| Envoi de la provenance par le site | ce dépôt | en ligne depuis le 2026-10-31 |
| Colonne `pms_demandes.provenance` (jsonb) | Supabase `ndoxvlikhmmixvhuqczs` | créée le 2026-10-31 (migration `pms_demandes_provenance`) |
| Lecture par la fonction `generer-pms`, ligne « Provenance : … » dans la note Closera | fonction Edge `generer-pms` (code hors de ce dépôt) | en ligne depuis le 2026-11-01 (version 18) |
| Canal annoté (page rechargée, arrivée plus d'une heure avant l'envoi), heure d'arrivée, identifiant du clic Google Ads (avec l'accord pour la publicité) | ce dépôt | 2026-11-17 ; le canal annoté passe déjà par la version 18 |
| Clic Google Ads transmis à Closera (`attribution` → `lead_attributions`, section « Clic publicitaire » de la fiche) | fonction `generer-pms` | en ligne depuis le 2026-11-17 (version 19, voir `generer-pms-v19.md`) |

La version 18 reprend la version 16 à l'identique, sauf deux fichiers :
`_shared/pms/closera.ts` (types `Provenance`, `lireProvenance`, `decrireProvenance`, 2e ligne
de la note) et `_shared/pms/traitement.ts` (provenance lue dans la demande, enregistrée avec
elle et passée à `construireProspect`). Elle ajoute aussi `_shared/pms/types.ts`, copie de
`src/lib/pms/genere/types.ts`, absent de la version 16 déployée.

La version 17 (2026-11-01, 3 h 14) ne contenait qu'un `index.ts` vide : elle avait été déployée
depuis l'éditeur du tableau de bord Supabase. Cette fonction compte 27 fichiers : la déployer
avec la CLI, depuis un dossier qui contient tout son code :

```bash
supabase functions deploy generer-pms --project-ref ndoxvlikhmmixvhuqczs --no-verify-jwt
```

La vérification JWT doit rester désactivée : le site appelle la fonction sans connexion.

Résultat sur la fiche Closera, 2e ligne de la note :
`Provenance : Google Ads · mot-clé « pms gratuit » · arrivée sur /plan-de-maitrise-sanitaire`.

Le mot-clé n'apparaît que si la campagne Google Ads transmet `utm_term` (suffixe de l'URL
finale : `utm_source=google&utm_medium=cpc&utm_campaign=pms-recherche&utm_term={keyword}`).
La fonction de relance `relancer-pms` n'est pas couverte : elle écrira « non transmise ».

## Campagne d'un lead : ce que dit la note

Les paramètres d'une annonce restent dans l'adresse tant que le visiteur ne change pas de page.
Un onglet rechargé ou rouvert (un téléphone recharge les onglets mis en veille) les relit,
parfois des heures après le clic : avant le 17/11/2026, une demande de PMS faite ainsi était
attribuée à la campagne du clic d'origine sans le dire (cas du 17/11 : « pms-recherche » un
jour où la seule annonce cliquée de cette campagne avait amené un autre prospect). Depuis :

- `Google Ads (page rechargée, clic antérieur)` : la page a été rechargée, rouverte ou revenue
  par « Précédent » ; la campagne et le mot-clé sont ceux d'un clic plus ancien ;
- `Google Ads (arrivée le 16/11 à 21 h 05)` : la demande part plus d'une heure après l'arrivée.

Suffixes d'URL des campagnes (Google Ads) :

| Campagne | Suffixe |
| --- | --- |
| PMS (réseau de recherche) | `utm_source=google&utm_medium=cpc&utm_campaign=pms-recherche&utm_term={keyword}` |
| PMax – PMS gratuit | `utm_source=google&utm_medium=cpc&utm_campaign=pms-pmax` (depuis le 17/11/2026 ; Google ne fournit pas de mot-clé en Performance Max) |
| Application HACCP (réseau de recherche, à créer) | `utm_source=google&utm_medium=cpc&utm_campaign=app-recherche&utm_term={keyword}` |

## Demandes de démo dans Closera (décembre 2026)

Une demande de démo (`/demander-demo` ou le formulaire de `/application-pms`,
`src/components/FormulaireDemo.tsx`) crée désormais un prospect dans Closera, comme un PMS
généré. Le site envoie à la fonction `send-contact-notification` la page du formulaire et la
provenance de la visite ; la fonction construit le prospect (`_shared/demo/closera_demo.ts`),
l'envoie à Closera avec les secrets `CLOSERA_API_URL` et `CLOSERA_API_TOKEN` déjà utilisés par
`generer-pms`, puis envoie les e-mails. L'e-mail interne dit si le prospect est parti
(« Closera : Prospect créé » ou « Non transmis : … »).

Note de la fiche :

```
[08/12/2026] Démo demandée sur lockhaccp.fr (page /application-pms)
Provenance : Google Ads · mot-clé « application haccp » · campagne app-recherche · arrivée sur /application-pms
Contact : Jeanne Martin
Taille : 11 à 25 employés
Message : …
À la fin de la démo : code promo -15 % à vie sur l'abonnement
Essai : 14 jours sans carte bancaire
```

Source du prospect : `demo`. Si Closera refuse cette source (réponse 400, 422 ou tableau
`errors`), le prospect est renvoyé une fois avec la source `pms` : la note commence toujours
par « Démo demandée ». Une panne (réseau, délai, jeton refusé) n'est pas retentée.

Déployée le 08/12/2026 : version 15 de `send-contact-notification`, par l'API, sous la même
forme que `generer-pms` (un `index.ts` d'une ligne qui importe
`supabase/functions/send-contact-notification/index.ts` de ce dépôt depuis
`raw.githubusercontent.com`, au commit `40dcc48`). Modifier la fonction demande donc de pousser
le commit puis de redéployer en pointant sur lui. `verify_jwt` est resté à `true`, comme sur la
version 14 (le site appelle la fonction avec sa clé publique, ce qui suffit) ; `supabase/config.toml`
indique `false`, valeur qu'appliquerait un déploiement par la ligne de commande :

```bash
supabase functions deploy send-contact-notification --project-ref ndoxvlikhmmixvhuqczs --no-verify-jwt
```

Reste à faire : envoyer une demande de démo de test et vérifier la fiche dans Closera (source
acceptée, note, clic publicitaire). Le démarrage de la version 15 a été vérifié, pas l'arrivée
d'un prospect.

La remise annoncée (−15 %) est écrite à deux endroits : `REMISE_DEMO_POURCENT` dans
`src/lib/launch.ts` (site) et le texte de la fonction (note Closera, e-mail de confirmation).
Un test vérifie que la note et le site annoncent le même pourcentage.

## Version 19 déployée par l'API (2026-11-17)

Le code complet de la version en ligne est versionné ici : `supabase/functions/generer-pms/`
et `supabase/functions/_shared/pms/` (copie de la version 18 téléchargée sur Supabase, plus
`types.ts`, plus les changements de la version 19 dans `closera.ts` et `traitement.ts`).

L'outil de déploiement de Claude exige le contenu de chaque fichier (730 Ko ici, dont 558 Ko
d'images en base64 dans `pdf/ressources.ts`) : la version déployée est un `index.ts` d'une
ligne qui importe `supabase/functions/generer-pms/index.ts` de ce dépôt depuis
`raw.githubusercontent.com/AlanT-lock/lockhaccp-vitrine/<commit>/…`. Deno intègre tout au
déploiement : aucun appel réseau à l'exécution, et un commit figé (pas `main`) : une
modification du dépôt ne change rien en ligne tant qu'on ne redéploie pas. Aucun secret dans
ce code (`RESEND_API_KEY`, `CLOSERA_API_TOKEN`… restent dans les secrets Supabase).

Déployer ensuite depuis ce dépôt avec la CLI (le `config.toml` garde `verify_jwt = false`) :

```bash
supabase functions deploy generer-pms --project-ref ndoxvlikhmmixvhuqczs
```

**À reporter dans le projet lockhaccp** (source du code généré) avant d'y redéployer, sinon la
version 19 est écrasée : `closera.ts` et `traitement.ts` (`construireProspect(…, provenance, id)`).
