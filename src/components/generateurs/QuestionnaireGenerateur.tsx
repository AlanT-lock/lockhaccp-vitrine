// Questionnaire des générateurs d'affichages et de DUERP, une étape par écran,
// sur le modèle du questionnaire PMS (../pms/QuestionnairePms.tsx). Le métier
// et les coordonnées sont repris du profil du visiteur (lib/generateurs/profil).
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ChampQuestion } from "@/components/pms/ChampQuestion";
import { identify, trackEvent } from "@/lib/analytics";
import { signalerConversion } from "@/lib/conversions";
import { ErreurGenerateur, generer, obtenirApercu, type Resume } from "@/lib/generateurs/api";
import { enregistrerProfil, lireProfil } from "@/lib/generateurs/profil";
import { marquerGenere } from "@/lib/generateurs/suivi";
import { suivreChampManquant, suivreErreur, suivreEtape, suivreFin } from "@/lib/generateurs/suivi-etapes";
import {
  type DefinitionGenerateur, derniereEtape, effacerBrouillon, erreursEtape, lireBrouillon, nettoyerReponses,
  premiereEtapeEnErreur, questionsDeLEtape, repartirErreursServeur, reponsesInitiales, sauverBrouillon,
} from "@/lib/generateurs/questionnaire";
import { METIERS } from "@/lib/pms/genere/metiers";
import type { MetierId, Reponses, ValeurReponse } from "@/lib/pms/genere/types";
import { cn } from "@/lib/utils";
import type { ResultatGenerateur } from "./PageFinGenerateur";

interface Props {
  g: DefinitionGenerateur;
  /** Phrase du récapitulatif, d'après l'aperçu du serveur. */
  recapitulatif: (resume: Resume) => ReactNode;
  libelleBouton: string;
  libelleEnvoi: string;
  onEnCours?: (enCours: boolean) => void;
  onGenere?: (resultat: ResultatGenerateur) => void;
}

export function QuestionnaireGenerateur({ g, recapitulatif, libelleBouton, libelleEnvoi, onEnCours, onGenere }: Props) {
  const derniere = derniereEtape(g);
  const [reponses, setReponses] = useState<Reponses>({} as Reponses);
  const [etape, setEtape] = useState(1);
  const [brouillon, setBrouillon] = useState<ReturnType<typeof lireBrouillon>>(null);
  const [metierProfil, setMetierProfil] = useState<MetierId | undefined>();
  const [montrerErreurs, setMontrerErreurs] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [erreursServeur, setErreursServeur] = useState<Record<string, string>>({});
  const [termine, setTermine] = useState(false);
  const [siteWeb, setSiteWeb] = useState("");

  useEffect(() => {
    setBrouillon(lireBrouillon(g));
    setMetierProfil(lireProfil().metier as MetierId | undefined);
  }, [g]);

  useEffect(() => {
    if (reponses.metier && !termine) sauverBrouillon(g, reponses, etape);
  }, [g, reponses, etape, termine]);

  const premierAffichage = useRef(true);
  useEffect(() => {
    if (premierAffichage.current) {
      premierAffichage.current = false;
      return;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [etape]);

  // Suivi des abandons : chaque écran affiché, une fois par chargement de page
  // (sans aucune coordonnée, voir lib/generateurs/suivi-etapes).
  useEffect(() => {
    if (!termine) suivreEtape(g.id, etape, reponses.metier);
    // Le métier est lu au moment où l'écran s'affiche.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g.id, etape, termine]);

  const enCours = etape > 1 || termine;
  useEffect(() => {
    onEnCours?.(enCours);
  }, [enCours, onEnCours]);

  const questions = useMemo(() => questionsDeLEtape(g, etape, reponses), [g, etape, reponses]);
  const erreurs = useMemo(() => {
    const duServeur = Object.fromEntries(Object.entries(erreursServeur).filter(([id]) => questions.some((q) => q.id === id)));
    return { ...duServeur, ...erreursEtape(g, etape, reponses) };
  }, [g, etape, reponses, questions, erreursServeur]);

  const allerA = (e: number) => setEtape(e);

  const choisirMetier = (m: MetierId) => {
    if (m !== reponses.metier) setReponses(reponsesInitiales(g, m, lireProfil()));
    trackEvent(`${g.id}_metier_choisi`, { metier: m });
    signalerConversion(`conversion_${g.id}_commence`);
    setMontrerErreurs(false);
    allerA(2);
  };

  const repondre = (id: string, v: ValeurReponse | undefined) => {
    setErreursServeur((e) => {
      if (!(id in e)) return e;
      const { [id]: _corrigee, ...reste } = e;
      return reste;
    });
    setReponses((r) => {
      const suivant = { ...r } as Reponses;
      if (v === undefined) delete suivant[id];
      else suivant[id] = v;
      return nettoyerReponses(g, suivant);
    });
  };

  const suivant = () => {
    if (Object.keys(erreurs).length > 0) {
      suivreChampManquant(g.id, etape);
      setMontrerErreurs(true);
      return;
    }
    setMontrerErreurs(false);
    setErreurEnvoi(null);
    allerA(Math.min(derniere, etape + 1));
  };

  const retour = () => {
    setMontrerErreurs(false);
    allerA(Math.max(1, etape - 1));
  };

  const envoyer = async () => {
    const incomplete = premiereEtapeEnErreur(g, reponses);
    if (incomplete !== null) {
      suivreChampManquant(g.id, incomplete);
      allerA(incomplete);
      setMontrerErreurs(true);
      return;
    }
    setEnvoi(true);
    setErreurEnvoi(null);
    try {
      const r = await generer(g, reponses, siteWeb);
      trackEvent(`${g.id}_genere`, { metier: reponses.metier });
      const email = String(reponses["coordonnees.email"] ?? "").trim();
      if (email) identify(email);
      signalerConversion(`conversion_${g.id}_genere`);
      enregistrerProfil(reponses);
      marquerGenere(g.id);
      suivreFin(g.id, reponses.metier);
      effacerBrouillon(g);
      setTermine(true);
      onGenere?.({ lien: r.lien, email, resume: r.resume });
    } catch (e) {
      suivreErreur(g.id, e instanceof ErreurGenerateur ? e.statut : "reseau", e instanceof Error ? e.message : String(e));
      const aCorriger = e instanceof ErreurGenerateur && e.statut === 400 ? repartirErreursServeur(g, e.erreurs) : null;
      if (aCorriger?.etape) {
        setErreursServeur(aCorriger.erreurs);
        allerA(aCorriger.etape);
        setMontrerErreurs(true);
        setErreurEnvoi("Certaines réponses doivent être corrigées : elles sont signalées ci-dessous.");
        return;
      }
      setErreurEnvoi(e instanceof ErreurGenerateur ? e.message : "Une erreur est survenue. Réessayez dans quelques minutes.");
    } finally {
      setEnvoi(false);
    }
  };

  if (termine) return null;
  const infoEtape = g.etapes[etape - 1];

  return (
    <div>
      {etape === 1 && brouillon && (
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 sm:flex-row sm:items-center">
          <span className="text-sm">Vous aviez commencé. Reprendre où vous en étiez ?</span>
          <div className="flex gap-2">
            <Button size="sm" variant="hero" onClick={() => { setReponses(brouillon.reponses); allerA(Math.max(2, brouillon.etape)); setBrouillon(null); }}>Reprendre</Button>
            <Button size="sm" variant="outline" onClick={() => { effacerBrouillon(g); setBrouillon(null); }}>Recommencer</Button>
          </div>
        </div>
      )}

      <div className="mb-6">
        <div className="mb-2 flex justify-between text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{infoEtape.titre}</span>
          <span>Étape {etape} sur {derniere}</span>
        </div>
        <Progress value={(etape / derniere) * 100} aria-label={`Progression : étape ${etape} sur ${derniere}`} className="h-2" />
        <p className="mt-2 text-sm text-muted-foreground">{infoEtape.sousTitre}</p>
      </div>

      {etape === 1 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {METIERS.map((m) => {
            const choisi = (reponses.metier ?? metierProfil) === m.id;
            return (
              <button key={m.id} type="button" onClick={() => choisirMetier(m.id)}
                className={cn(
                  "min-h-[88px] rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_hsl(211_100%_20%/0.4)]",
                  choisi ? "border-primary bg-primary-light" : "border-border bg-white hover:border-primary/60",
                )}>
                <span className="block font-semibold text-foreground">{m.libelle}</span>
                <span className="mt-1 block text-xs text-muted-foreground">{m.description}</span>
              </button>
            );
          })}
        </div>
      )}

      {etape === g.etapeRecapitulatif && <Recapitulatif g={g} reponses={reponses} phrase={recapitulatif} allerA={allerA} />}

      {etape !== 1 && etape !== g.etapeRecapitulatif && (
        <div className="space-y-4">
          {questions.map((q) => (
            <ChampQuestion key={q.id} question={q} valeur={reponses[q.id]}
              erreur={montrerErreurs ? erreurs[q.id] : undefined}
              onChange={(v) => repondre(q.id, v)} />
          ))}
          {etape === derniere && (
            <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto", width: 1, height: 1, overflow: "hidden" }}>
              <label>Site web<input tabIndex={-1} autoComplete="off" value={siteWeb} onChange={(e) => setSiteWeb(e.target.value)} /></label>
            </div>
          )}
        </div>
      )}

      {montrerErreurs && Object.keys(erreurs).length > 0 && (
        <p className="mt-4 text-sm text-destructive">Complétez les champs signalés pour continuer.</p>
      )}
      {erreurEnvoi && <p className="mt-4 text-sm text-destructive">{erreurEnvoi}</p>}

      {etape > 1 && (
        <div className="mt-8 flex justify-between gap-3">
          <Button variant="outline" onClick={retour} disabled={envoi} className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Retour
          </Button>
          {etape < derniere ? (
            <Button variant="hero" onClick={suivant} className="gap-2">Suivant <ArrowRight className="h-4 w-4" /></Button>
          ) : (
            <Button variant="hero" onClick={envoyer} disabled={envoi} className="gap-2">
              {envoi ? <><Loader2 className="h-4 w-4 animate-spin" /> {libelleEnvoi}</> : libelleBouton}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function Recapitulatif(props: {
  g: DefinitionGenerateur;
  reponses: Reponses;
  phrase: (resume: Resume) => ReactNode;
  allerA: (etape: number) => void;
}) {
  const [resume, setResume] = useState<Resume | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const { g, reponses } = props;

  useEffect(() => {
    let actif = true;
    obtenirApercu(g, reponses)
      .then((r) => actif && setResume(r))
      .catch((e) => actif && setErreur(e instanceof ErreurGenerateur ? e.message : "Aperçu indisponible."));
    return () => {
      actif = false;
    };
  }, [g, reponses]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
        {resume ? (
          <p className="text-foreground">{props.phrase(resume)}</p>
        ) : erreur ? (
          <p className="text-muted-foreground">{erreur} Vous pouvez tout de même continuer.</p>
        ) : (
          <p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Calcul de vos documents…</p>
        )}
      </div>
      <ul className="divide-y divide-border rounded-xl border border-border">
        {g.etapes.slice(1, g.etapeRecapitulatif - 1).map((e, i) => (
          <li key={e.titre} className="flex items-center justify-between px-4 py-3">
            <span>{e.titre}</span>
            <button type="button" className="text-sm font-medium text-primary" onClick={() => props.allerA(i + 2)}>Modifier</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
