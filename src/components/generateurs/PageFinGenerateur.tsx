// Page de fin commune aux générateurs d'affichages et de DUERP : le dossier à
// télécharger, ce qu'il contient, les prochaines étapes, les deux autres
// générateurs, puis l'application (essai de 14 jours).
import { useEffect } from "react";
import { CheckCircle, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BlocApplication } from "@/components/BlocApplication";
import { ListeCoches } from "@/components/design/elements";
import { AutresGenerateurs } from "./AutresGenerateurs";
import type { IdGenerateur } from "@/lib/generateurs/pages";

export interface ResultatGenerateur {
  lien: string;
  email: string;
  resume: Record<string, number>;
}

export function PageFinGenerateur(props: {
  generateur: Exclude<IdGenerateur, "pms">;
  titre: string;
  libelleTelechargement: string;
  contenu: string[];
  etapes: string[];
  resultat: ResultatGenerateur;
}) {
  const { lien, email } = props.resultat;
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <>
      <section className="pb-6 pt-28 sm:pt-32 lg:pt-36">
        <div className="container mx-auto max-w-3xl px-4 sm:px-6">
          <div className="rounded-[2rem] border border-white/80 bg-white/95 p-6 text-center shadow-[0_40px_80px_-45px_hsl(211_100%_20%/0.5)] sm:p-10">
            <CheckCircle className="mx-auto h-14 w-14 text-green-600" aria-hidden="true" />
            <h1 className="mt-5 font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground sm:text-3xl">{props.titre}</h1>
            <p className="mt-2 text-muted-foreground">
              Nous vous l'avons aussi envoyé par e-mail à <strong className="break-words">{email}</strong>.
            </p>
            {lien && (
              <div className="mt-6">
                <Button variant="hero" size="xl" className="gap-2" asChild>
                  <a href={lien} download>
                    <Download className="h-5 w-5" /> {props.libelleTelechargement}
                  </a>
                </Button>
              </div>
            )}
            <div className="mx-auto mt-7 max-w-xl border-t border-border/80 pt-6 text-left">
              <p className="text-sm text-muted-foreground">Vous recevez un fichier .zip : double-cliquez dessus pour l'ouvrir. Il contient :</p>
              <div className="mt-4 text-sm"><ListeCoches items={props.contenu} /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="container mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground">Et maintenant</h2>
          <ol className="mt-5 space-y-3">
            {props.etapes.map((e, i) => (
              <li key={e} className="flex gap-4 rounded-2xl border border-border/80 bg-white/85 p-4">
                <span className="font-heading text-sm font-extrabold tabular-nums text-primary">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-foreground/90">{e}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <AutresGenerateurs actuel={props.generateur} />

      <section className="pb-24 pt-4">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 overflow-hidden rounded-[2rem] bg-primary p-8 text-white sm:p-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-heading text-[clamp(1.7rem,3.2vw,2.4rem)] font-extrabold leading-[1.1] tracking-[-0.03em]">
                Vos registres HACCP, tenus sur tablette
              </h2>
              <p className="mt-4 max-w-xl leading-relaxed text-white/80">
                Températures, nettoyage, réceptions, étiquettes : LockHACCP vous rappelle chaque contrôle et garde tout
                l'historique pour le jour de l'inspection. 14 jours d'essai, sans carte bancaire.
              </p>
            </div>
            <div className="flex justify-center rounded-3xl bg-white p-6 lg:col-span-5">
              <BlocApplication />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
