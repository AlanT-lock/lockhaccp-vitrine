// Affiche une question du référentiel selon son type, avec son aide et son erreur.
import type { ElementListe, MetierId, Question, ValeurReponse } from "@/lib/pms/genere/types";
import { optionsPourMetier } from "@/lib/pms/genere/reponses";
import { valeurSaisie } from "@/lib/pms/questionnaire";
import { BoutonChoix, CaseACocher, champTexte } from "./Choix";
import { ListePlats } from "@/components/generateurs/ListePlats";

const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

export function ChampQuestion(props: {
  question: Question;
  valeur: ValeurReponse | undefined;
  erreur?: string;
  /** Métier du visiteur : seules ses cases sont proposées (PMS 2026.5). */
  metier?: MetierId;
  onChange: (v: ValeurReponse | undefined) => void;
}) {
  const { question: q, valeur: v, onChange } = props;
  const options = props.metier ? optionsPourMetier(q, props.metier) : (q.options ?? []);
  const tableau = (Array.isArray(v) ? v : []) as string[];
  const basculer = (x: string) => onChange(tableau.includes(x) ? tableau.filter((y) => y !== x) : [...tableau, x]);

  let champ: React.ReactNode;
  switch (q.type) {
    case "oui_non":
      champ = (
        <div className="flex gap-2">
          <BoutonChoix actif={v === true} onClick={() => onChange(true)}>Oui</BoutonChoix>
          <BoutonChoix actif={v === false} onClick={() => onChange(false)}>Non</BoutonChoix>
        </div>
      );
      break;
    case "nombre":
      champ = (
        <input className={`${champTexte} max-w-[10rem]`} type="number" min={0} inputMode="numeric"
          value={typeof v === "number" ? String(v) : ""}
          onChange={(e) => onChange(e.target.value === "" ? undefined : Math.max(0, Math.floor(Number(e.target.value))))} />
      );
      break;
    case "texte":
      champ = (
        <input className={champTexte} maxLength={200} value={typeof v === "string" ? v : ""} placeholder={q.exemple}
          type={q.id === "coordonnees.email" ? "email" : q.id === "coordonnees.telephone" ? "tel" : "text"}
          autoComplete={q.id === "coordonnees.email" ? "email" : q.id === "coordonnees.telephone" ? "tel" : q.id === "coordonnees.code_postal" ? "postal-code" : q.id === "coordonnees.ville" ? "address-level2" : q.id === "coordonnees.nom" ? "organization" : undefined}
          onChange={(e) => onChange(valeurSaisie(q, e.target.value))} />
      );
      break;
    case "jours":
      champ = <div className="flex flex-wrap gap-2">{JOURS.map((j) => <BoutonChoix key={j} actif={tableau.includes(j)} onClick={() => basculer(j)}>{j.slice(0, 3)}</BoutonChoix>)}</div>;
      break;
    case "choix_multiple":
      // Longue liste (préparations, zones) : cases à cocher les unes sous les autres, lisibles sur mobile.
      champ = options.length > 4
        ? (
          <div className={q.id === "nettoyage.zones_cochees" ? "grid gap-2 sm:grid-cols-2" : "grid gap-2"}>
            {options.map((o) => <CaseACocher key={o.valeur} coche={tableau.includes(o.valeur)} onClick={() => basculer(o.valeur)}>{o.libelle}</CaseACocher>)}
          </div>
        )
        : <div className="flex flex-wrap gap-2">{options.map((o) => <BoutonChoix key={o.valeur} actif={tableau.includes(o.valeur)} onClick={() => basculer(o.valeur)}>{o.libelle}</BoutonChoix>)}</div>;
      break;
    case "choix_unique":
      champ = <div className="flex flex-wrap gap-2">{options.map((o) => <BoutonChoix key={o.valeur} actif={v === o.valeur} onClick={() => onChange(o.valeur)}>{o.libelle}</BoutonChoix>)}</div>;
      break;
    case "liste_plats":
      champ = <ListePlats valeur={v as ElementListe[]} onChange={onChange} />;
      break;
  }

  if (q.id === "coordonnees.consentement") {
    return (
      <div className="rounded-xl border border-border bg-card p-4">
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" className="mt-1 h-5 w-5" checked={v === true} onChange={(e) => onChange(e.target.checked)} />
          <span>
            {q.texte}{" "}
            <a href="/politique-confidentialite" target="_blank" rel="noreferrer" className="text-primary underline">Politique de confidentialité</a>.
            Vous pourrez vous désinscrire à tout moment.
          </span>
        </label>
        {props.erreur && <p className="mt-2 text-sm text-destructive">{props.erreur}</p>}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="font-medium text-foreground mb-1">{q.texte}{!q.obligatoire && q.type !== "choix_multiple" && <span className="text-muted-foreground font-normal"> (facultatif)</span>}</p>
      {q.aide && <p className="text-sm text-muted-foreground mb-3">{q.aide}</p>}
      <div className={q.aide ? "" : "mt-3"}>{champ}</div>
      {props.erreur && <p className="mt-2 text-sm text-destructive">{props.erreur}</p>}
    </div>
  );
}
