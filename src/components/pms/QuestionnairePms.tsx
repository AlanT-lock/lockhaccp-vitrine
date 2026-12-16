// Questionnaire du générateur gratuit de Plan de Maîtrise Sanitaire, une étape par écran.
// Intégré en haut de /plan-de-maitrise-sanitaire (une seule adresse pour la présentation et le
// générateur ; /pms redirige vers cette page). Logique inchangée par rapport à l'ancienne page /pms.
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ChampQuestion } from "@/components/pms/ChampQuestion";
import type { ResultatPms } from "@/components/pms/PageFin";
import { Recapitulatif } from "@/components/pms/Recapitulatif";
import { identify, trackEvent } from "@/lib/analytics";
import { signalerConversion } from "@/lib/conversions";
import { enregistrerProfil, lireProfil, preRemplir } from "@/lib/generateurs/profil";
import { marquerGenere } from "@/lib/generateurs/suivi";
import { suivreChampManquant, suivreErreur, suivreEtape, suivreFin } from "@/lib/generateurs/suivi-etapes";
import { QUESTIONS } from "@/lib/pms/genere/questions";
import { ErreurPms, genererPms } from "@/lib/pms/api";
import { METIERS } from "@/lib/pms/genere/metiers";
import {
  ETAPE_RECAPITULATIF, ETAPES, effacerBrouillon, erreursEtape, lireBrouillon, nettoyerReponses, premiereEtapeEnErreur,
  questionsDeLEtape, repartirErreursServeur, reponsesInitiales, sauverBrouillon,
} from "@/lib/pms/questionnaire";
import type { MetierId, Question, Reponses, ValeurReponse } from "@/lib/pms/genere/types";
import { cn } from "@/lib/utils";

const DERNIERE = ETAPES.length;

interface Props {
  /** Prévenu quand le visiteur entre dans le questionnaire (après le choix du métier) ou en sort. */
  onEnCours?: (enCours: boolean) => void;
  /** Appelé une fois le dossier généré : la page affiche alors la page de fin à la place du questionnaire. */
  onGenere?: (resultat: ResultatPms) => void;
}

export function QuestionnairePms({ onEnCours, onGenere }: Props) {
  const [reponses, setReponses] = useState<Reponses>({} as Reponses);
  const [etape, setEtape] = useState(1);
  const [brouillon, setBrouillon] = useState<ReturnType<typeof lireBrouillon>>(null);
  const [montrerErreurs, setMontrerErreurs] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  /** Avancement de la génération (0 à 1), affiché sur le bouton. */
  const [progression, setProgression] = useState(0);
  const [erreurEnvoi, setErreurEnvoi] = useState<string | null>(null);
  const [erreursServeur, setErreursServeur] = useState<Record<string, string>>({});
  const [termine, setTermine] = useState(false);
  const [siteWeb, setSiteWeb] = useState("");

  useEffect(() => {
    setBrouillon(lireBrouillon());
  }, []);

  useEffect(() => {
    if (reponses.metier && !termine) sauverBrouillon(reponses, etape);
  }, [reponses, etape, termine]);

  // Haut de page à chaque écran (pas au premier affichage : la page de présentation reste où elle est).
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
    if (!termine) suivreEtape("pms", etape, reponses.metier);
    // Le métier est lu au moment où l'écran s'affiche.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etape, termine]);

  // Mode « questionnaire » dès la 2e étape (et une fois le dossier généré) : la page masque sa présentation.
  const enCours = etape > 1 || termine;
  useEffect(() => {
    onEnCours?.(enCours);
  }, [enCours, onEnCours]);

  const questions = useMemo(() => questionsDeLEtape(etape, reponses), [etape, reponses]);
  const erreurs = useMemo(() => {
    // Les erreurs renvoyées par le serveur s'ajoutent à celles de l'écran
    // jusqu'à ce que le visiteur modifie la réponse concernée.
    const duServeur = Object.fromEntries(Object.entries(erreursServeur).filter(([id]) => questions.some((q) => q.id === id)));
    return { ...duServeur, ...erreursEtape(etape, reponses) };
  }, [etape, reponses, questions, erreursServeur]);

  const allerA = (e: number) => setEtape(e);

  const choisirMetier = (m: MetierId) => {
    // Coordonnées déjà données à un autre générateur : reprises du profil.
    if (m !== reponses.metier) setReponses(preRemplir(reponsesInitiales(m), lireProfil(), QUESTIONS.map((q) => q.id)));
    trackEvent("pms_metier_choisi", { metier: m });
    signalerConversion("conversion_pms_commence");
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
      return nettoyerReponses(suivant);
    });
  };

  const suivant = () => {
    if (Object.keys(erreurs).length > 0) {
      suivreChampManquant("pms", etape);
      setMontrerErreurs(true);
      return;
    }
    setMontrerErreurs(false);
    setErreurEnvoi(null);
    allerA(Math.min(DERNIERE, etape + 1));
  };

  const retour = () => {
    setMontrerErreurs(false);
    allerA(Math.max(1, etape - 1));
  };

  const generer = async () => {
    // Contrôle de tout le questionnaire : un brouillon repris ou un retour en
    // arrière a pu laisser une étape antérieure incomplète.
    const incomplete = premiereEtapeEnErreur(reponses);
    if (incomplete !== null) {
      suivreChampManquant("pms", incomplete);
      allerA(incomplete);
      setMontrerErreurs(true);
      return;
    }
    setEnvoi(true);
    setProgression(0);
    setErreurEnvoi(null);
    try {
      const r = await genererPms(reponses, siteWeb, setProgression);
      trackEvent("pms_genere", { metier: reponses.metier });
      // Rattache les statistiques de visite à la demande (comme pour les formulaires de contact).
      const email = String(reponses["coordonnees.email"] ?? "").trim();
      if (email) identify(email);
      signalerConversion("conversion_pms_genere");
      enregistrerProfil(reponses);
      marquerGenere("pms");
      suivreFin("pms", reponses.metier);
      effacerBrouillon();
      setTermine(true);
      onGenere?.({ lien: r.lien, email: String(reponses["coordonnees.email"] ?? ""), reponses, resume: r.resume });
    } catch (e) {
      suivreErreur("pms", e instanceof ErreurPms ? e.statut : "reseau", e instanceof Error ? e.message : String(e));
      const aCorriger = e instanceof ErreurPms && e.statut === 400 ? repartirErreursServeur(e.erreurs) : null;
      if (aCorriger?.etape) {
        setErreursServeur(aCorriger.erreurs);
        allerA(aCorriger.etape);
        setMontrerErreurs(true);
        setErreurEnvoi("Certaines réponses doivent être corrigées : elles sont signalées ci-dessous.");
        return;
      }
      setErreurEnvoi(e instanceof ErreurPms ? e.message : "Une erreur est survenue. Réessayez dans quelques minutes.");
    } finally {
      setEnvoi(false);
    }
  };

  const infoEtape = ETAPES[etape - 1];

  return (
    <div>
      {!termine && (
        <>
          {etape === 1 && brouillon && (
            <div className="mb-6 rounded-xl border border-primary/30 bg-primary/5 p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
              <span className="text-sm">Vous aviez commencé votre PMS. Reprendre où vous en étiez ?</span>
              <div className="flex gap-2">
                <Button size="sm" variant="hero" onClick={() => { setReponses(brouillon.reponses); allerA(Math.max(2, brouillon.etape)); setBrouillon(null); }}>Reprendre</Button>
                <Button size="sm" variant="outline" onClick={() => { effacerBrouillon(); setBrouillon(null); }}>Recommencer</Button>
              </div>
            </div>
          )}

          <div className="mb-6">
            <div className="flex justify-between text-sm text-muted-foreground mb-2">
              <span className="font-semibold text-foreground">{infoEtape.titre}</span>
              <span>Étape {etape} sur {DERNIERE}</span>
            </div>
            <Progress value={(etape / DERNIERE) * 100} aria-label={`Progression : étape ${etape} sur ${DERNIERE}`} className="h-2" />
            <p className="text-sm text-muted-foreground mt-2">{infoEtape.sousTitre}</p>
          </div>

          {etape === 1 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {METIERS.map((m) => (
                <button key={m.id} type="button" onClick={() => choisirMetier(m.id)}
                  className={cn(
                    "min-h-[88px] rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-18px_hsl(211_100%_20%/0.4)]",
                    reponses.metier === m.id ? "border-primary bg-primary-light" : "border-border bg-white hover:border-primary/60",
                  )}>
                  <span className="block font-semibold text-foreground">{m.libelle}</span>
                  <span className="block text-xs text-muted-foreground mt-1">{m.description}</span>
                </button>
              ))}
            </div>
          )}

          {etape === ETAPE_RECAPITULATIF && <Recapitulatif reponses={reponses} allerA={(e) => allerA(e)} />}

          {etape !== 1 && etape !== ETAPE_RECAPITULATIF && (
            <div className="space-y-4">
              {questions.map((q) => (
                <Champ key={q.id} q={q} questions={questions} reponses={reponses}
                  erreur={montrerErreurs ? erreurs[q.id] : undefined}
                  onChange={(v) => repondre(q.id, v)} />
              ))}
              {etape === DERNIERE && (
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
              {etape < DERNIERE ? (
                <Button variant="hero" onClick={suivant} className="gap-2">Suivant <ArrowRight className="h-4 w-4" /></Button>
              ) : (
                <Button variant="hero" onClick={generer} disabled={envoi} className="gap-2">
                  {envoi
                    ? <><Loader2 className="h-4 w-4 animate-spin" /> Préparation de vos documents… {Math.round(progression * 100)} %</>
                    : "Générer mon PMS"}
                </Button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

/**
 * Une question, précédée d'un intertitre à l'étape « Équipements et
 * nettoyage » (les deux parties partagent le même écran).
 */
function Champ(props: {
  q: Question;
  questions: Question[];
  reponses: Reponses;
  erreur?: string;
  onChange: (v: ValeurReponse | undefined) => void;
}) {
  const { q, questions } = props;
  const premiere = (prefixe: string) => questions.find((x) => x.id.startsWith(prefixe))?.id === q.id;
  const intertitre = q.etape !== 4 ? null : premiere("equipements.") ? "Vos équipements" : premiere("nettoyage.") ? "Votre nettoyage" : null;
  return (
    <>
      {intertitre && <h3 className={cn("text-base font-semibold text-foreground", intertitre === "Votre nettoyage" && "pt-2")}>{intertitre}</h3>}
      <ChampQuestion question={q} valeur={props.reponses[q.id]} metier={props.reponses.metier} erreur={props.erreur} onChange={props.onChange} />
    </>
  );
}
