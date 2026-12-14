// Plats de la carte et leurs allergènes (générateur d'affichages) : le tableau
// des allergènes sort déjà rempli. Un plat par carte, les 14 allergènes en cases.
import { Plus, Trash2 } from "lucide-react";
import { ALLERGENES, PLATS_MAX } from "@/lib/generateurs/genere/allergenes";
import type { ElementListe } from "@/lib/pms/genere/types";
import { champTexte } from "@/components/pms/Choix";
import { cn } from "@/lib/utils";

export function ListePlats(props: { valeur: ElementListe[] | undefined; onChange: (v: ElementListe[]) => void }) {
  const plats = props.valeur ?? [];
  const maj = (i: number, p: ElementListe) => props.onChange(plats.map((x, j) => (j === i ? p : x)));
  const allergenes = (p: ElementListe) => (Array.isArray(p.allergenes) ? (p.allergenes as unknown as string[]) : []);
  const basculer = (i: number, a: string) => {
    const liste = allergenes(plats[i]);
    const suivante = liste.includes(a) ? liste.filter((x) => x !== a) : [...liste, a];
    maj(i, { ...plats[i], allergenes: suivante as unknown as ElementListe[] });
  };
  return (
    <div className="space-y-3">
      {plats.map((p, i) => (
        <div key={i} className="rounded-xl border border-border p-3">
          <div className="flex gap-2">
            <input className={champTexte} value={p.nom} maxLength={80} placeholder="Burger maison"
              aria-label={`Nom du plat ${i + 1}`} onChange={(e) => maj(i, { ...p, nom: e.target.value })} />
            <button type="button" aria-label="Supprimer ce plat" className="min-h-[44px] p-2 text-muted-foreground hover:text-destructive"
              onClick={() => props.onChange(plats.filter((_, j) => j !== i))}>
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <fieldset className="mt-3">
            <legend className="sr-only">Allergènes de {p.nom || `ce plat`}</legend>
            <div className="flex flex-wrap gap-1.5">
              {ALLERGENES.map((a) => {
                const actif = allergenes(p).includes(a.valeur);
                return (
                  <button key={a.valeur} type="button" aria-pressed={actif} onClick={() => basculer(i, a.valeur)}
                    className={cn(
                      "min-h-[36px] rounded-full border px-3 text-xs font-medium transition-colors",
                      actif ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background hover:border-primary/60",
                    )}>
                    {a.libelle}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      ))}
      {plats.length < PLATS_MAX && (
        <button type="button" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-primary"
          onClick={() => props.onChange([...plats, { nom: "", allergenes: [] as unknown as ElementListe[] }])}>
          <Plus className="h-4 w-4" /> Ajouter un plat
        </button>
      )}
    </div>
  );
}
