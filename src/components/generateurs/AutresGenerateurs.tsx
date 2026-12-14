// Cartes vers les deux autres générateurs gratuits (pages de fin et pages des générateurs).
import { Link } from "react-router-dom";
import { ArrowRight, ClipboardCheck, FileWarning, Megaphone, type LucideIcon } from "lucide-react";
import { type IdGenerateur, lienGenerateur, PAGES_GENERATEURS } from "@/lib/generateurs/pages";

const ICONES: Record<IdGenerateur, LucideIcon> = { pms: ClipboardCheck, affichages: Megaphone, duerp: FileWarning };

export function AutresGenerateurs({ actuel, titre = "Vos autres documents gratuits" }: { actuel: IdGenerateur; titre?: string }) {
  const autres = PAGES_GENERATEURS.filter((p) => p.id !== actuel);
  return (
    <section aria-labelledby="autres-generateurs" className="py-14 lg:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 id="autres-generateurs" className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground sm:text-3xl">
          {titre}
        </h2>
        <p className="mt-2 text-muted-foreground">Vos réponses sont gardées : vous n'aurez pas à les redonner.</p>
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {autres.map((p) => {
            const Icone = ICONES[p.id];
            return (
              <li key={p.id}>
                <Link to={lienGenerateur(p, actuel)}
                  className="group flex h-full gap-5 rounded-3xl border border-border/80 bg-white/90 p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_24px_50px_-30px_hsl(211_100%_20%/0.45)]">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1F2653] via-[#3B5798] to-[#5A96D0] text-white">
                    <Icone className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-heading text-lg font-bold text-foreground">{p.titre}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">{p.description}</span>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                      {p.action} gratuitement
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
