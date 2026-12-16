// Petits boutons de choix (oui/non, jours, options) partagés par les champs du questionnaire.
import { cn } from "@/lib/utils";

export function BoutonChoix(props: { actif: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      aria-pressed={props.actif}
      className={cn(
        "px-4 py-2 rounded-lg border text-sm font-medium transition-colors min-h-[44px]",
        props.actif
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-background text-foreground border-border hover:border-primary/60",
      )}
    >
      {props.children}
    </button>
  );
}

/** Case à cocher pleine largeur (longues listes : préparations, zones à nettoyer). */
export function CaseACocher(props: { coche: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={props.coche}
      onClick={props.onClick}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors min-h-[44px]",
        props.coche ? "border-primary bg-primary/5 text-foreground" : "border-border bg-background text-foreground hover:border-primary/60",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs font-bold",
          props.coche ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40 bg-background",
        )}
      >
        {props.coche ? "✓" : ""}
      </span>
      <span>{props.children}</span>
    </button>
  );
}

export const champTexte =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm min-h-[44px] focus:outline-none focus:ring-2 focus:ring-primary/40";
