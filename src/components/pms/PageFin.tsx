// Page de fin du générateur. En haut : le dossier PMS à télécharger. Ensuite, pourquoi
// l'application plutôt que les fiches papier du dossier : face-à-face calculé d'après les
// réponses du visiteur, vrais écrans de l'application, puis l'essai de 14 jours.
import { useEffect, useMemo, type MouseEvent } from "react";
import { ArrowRight, CheckCircle, Download, Gift, SprayCan, Thermometer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BlocApplication } from "@/components/BlocApplication";
import { EcransApplication } from "@/components/EcransApplication";
import { ComparatifPapier } from "@/components/accueil/ComparatifPapier";
import { Accent, ListeCoches, Surtitre, TITRE_H2, TelephoneHero } from "@/components/design/elements";
import { useMaintenant } from "@/hooks/useMaintenant";
import { storePourAgent } from "@/lib/app-store";
import { formatPriceEUR, getActivePricing } from "@/lib/launch";
import { SIGNUP_URL } from "@/lib/links";
import type { Resume } from "@/lib/pms/api";
import { bilanPapier, lignesComparatif, phraseFiches } from "@/lib/pms/fin";
import type { Reponses } from "@/lib/pms/genere/types";
import { mensuelEquivalent } from "@/lib/tarifs-affichage";
import { VIDEOS_APP } from "@/lib/videos-app";

/** Ce que le questionnaire transmet à la page une fois le dossier généré. */
export interface ResultatPms {
  lien: string;
  email: string;
  reponses: Reponses;
  resume: Resume;
}

const ANCRE_ESSAI = "essai";

const AVANTAGES = [
  "Un rappel chaque matin : plus de relevé oublié",
  "Chaque contrôle daté et signé par la personne qui l'a fait",
  "Le jour du contrôle, tout l'historique en quelques secondes",
];

/** Descend en douceur jusqu'au bloc de l'essai (ordinateur : le QR code s'y trouve). */
function allerALEssai(e: MouseEvent<HTMLAnchorElement>) {
  const cible = document.getElementById(ANCRE_ESSAI);
  if (!cible) return;
  e.preventDefault();
  cible.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function PageFin({ lien, email, reponses, resume }: ResultatPms) {
  const tarif = getActivePricing(useMaintenant());
  const prixAnnuel = formatPriceEUR(mensuelEquivalent(tarif.mainYearly));
  const lignes = useMemo(() => lignesComparatif(bilanPapier(reponses)), [reponses]);
  // Sur téléphone, le bouton ouvre directement le bon store ; sur ordinateur, il mène au QR code.
  const store = typeof navigator === "undefined" ? null : storePourAgent(navigator.userAgent, navigator.maxTouchPoints ?? 0);

  // La page remplace le questionnaire, dont le bouton « Générer » était en bas d'écran.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const contenu = [
    resume.ccp > 0 ? `Votre tableau HACCP (${resume.ccp} lignes)` : "Votre tableau HACCP",
    "Votre plan de nettoyage",
    `Le dossier « Traçabilité » : ${resume.registres > 1 ? `${resume.registres} fiches` : "les fiches"} à imprimer chaque mois`,
    `Le dossier « Affichage obligatoire » : ${resume.affiches > 1 ? `${resume.affiches} affiches` : "les affiches"} à imprimer et à afficher`,
  ];

  return (
    <>
      {/* 1. Le dossier : confirmation et téléchargement */}
      <section className="pb-6 pt-28 sm:pt-32 lg:pt-36">
        <div className="container mx-auto max-w-3xl px-4 sm:px-6">
          <div className="rounded-[2rem] border border-white/80 bg-white/95 p-6 text-center shadow-[0_40px_80px_-45px_hsl(211_100%_20%/0.5)] sm:p-10">
            <CheckCircle className="mx-auto h-14 w-14 text-green-600" aria-hidden="true" />
            <h1 className="mt-5 font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground sm:text-3xl">
              Merci ! Votre PMS est prêt
            </h1>
            <p className="mt-2 text-muted-foreground">
              Nous vous l'avons aussi envoyé par e-mail à <strong className="break-words">{email}</strong>.
            </p>
            {lien && (
              <div className="mt-6">
                <Button variant="hero" size="xl" className="gap-2" asChild>
                  <a href={lien} download>
                    <Download className="h-5 w-5" /> Télécharger mon dossier PMS
                  </a>
                </Button>
              </div>
            )}
            <div className="mx-auto mt-7 max-w-xl border-t border-border/80 pt-6 text-left">
              <p className="text-sm text-muted-foreground">
                Vous recevez un fichier .zip : double-cliquez dessus pour l'ouvrir. Il contient :
              </p>
              <div className="mt-4 text-sm">
                <ListeCoches items={contenu} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Le dossier dit quoi faire, l'application aide à le faire */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <Surtitre>Et maintenant</Surtitre>
              <h2 className={TITRE_H2}>
                Votre PMS dit quoi faire. L'application vous aide à le faire <Accent>chaque jour</Accent>.
              </h2>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                {phraseFiches(resume.registres)} L'application LockHACCP remplace ces fiches, sur votre téléphone ou
                votre tablette.
              </p>
              <div className="mt-7 text-lg">
                <ListeCoches items={AVANTAGES} />
              </div>
              <div className="mt-9">
                <Button variant="hero" size="xl" asChild className="group w-full sm:w-auto">
                  {store ? (
                    <a href={store} target="_blank" rel="noreferrer">
                      Essayer gratuitement 14 jours
                      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </a>
                  ) : (
                    <a href={`#${ANCRE_ESSAI}`} onClick={allerALEssai}>
                      Essayer gratuitement 14 jours
                      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </a>
                  )}
                </Button>
                <p className="mt-4 text-sm text-muted-foreground">
                  Sans carte bancaire, sans engagement. Votre PMS paramètre l'application pour vous.
                </p>
              </div>
            </div>
            <div className="lg:col-span-5">
              <TelephoneHero
                video={VIDEOS_APP.tour}
                puces={[
                  { icone: Thermometer, titre: "Réfrigérateur cuisine · 3 °C", detail: "Conforme, relevé enregistré" },
                  { icone: SprayCan, titre: "Nettoyage du jour", detail: "Surfaces de la plonge cochées" },
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Face-à-face, avec les nombres du visiteur */}
      <ComparatifPapier
        titre="Vos fiches papier, ou l'application ?"
        intro="Les deux sont acceptés lors d'un contrôle sanitaire. D'après vos réponses, voici ce qui change au quotidien."
        lignes={lignes}
      />

      {/* 4. Les vrais écrans */}
      <section className="pb-20 lg:pb-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <Surtitre>Les écrans</Surtitre>
            <h2 className={TITRE_H2}>L'application en images</h2>
            <p className="mt-5 text-lg text-muted-foreground">
              Les vrais écrans de l'application, tels que votre équipe les utilisera en cuisine.
            </p>
          </div>
          <EcransApplication />
        </div>
      </section>

      {/* 5. L'essai : installation et création du compte */}
      <section id={ANCRE_ESSAI} className="scroll-mt-24 pb-24 pt-4 lg:pb-32 lg:pt-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 overflow-hidden rounded-[2rem] border border-border/80 bg-white shadow-[0_30px_70px_-45px_hsl(211_100%_20%/0.45)] lg:grid-cols-12">
            <div className="relative overflow-hidden bg-primary p-8 text-white sm:p-12 lg:col-span-7">
              <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-secondary/30 blur-3xl" />
              <div className="relative">
                <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1 text-sm font-semibold">
                  <Gift className="h-4 w-4" /> Essai offert
                </p>
                <h2 className="mt-5 font-heading text-[clamp(1.8rem,3.4vw,2.6rem)] font-extrabold leading-[1.08] tracking-[-0.03em]">
                  14 jours d'essai, et votre PMS paramètre l'application
                </h2>
                <p className="mt-4 leading-relaxed text-white/80">
                  Votre essai démarre seulement le jour où vous créez votre compte. Sans carte bancaire, sans engagement.
                </p>
                <ol className="mt-7">
                  {[
                    <>Téléchargez l'application LockHACCP</>,
                    <>
                      Créez votre compte avec la même adresse e-mail : <strong className="break-words text-white">{email}</strong>
                    </>,
                    <>Votre PMS sert à paramétrer l'application : faites votre premier relevé</>,
                  ].map((etape, i) => (
                    <li key={i} className="flex items-start gap-4 border-b border-white/15 py-4 last:border-0">
                      <span className="font-heading text-sm font-extrabold tabular-nums text-secondary">{String(i + 1).padStart(2, "0")}</span>
                      <span className="min-w-0 text-white/90">{etape}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-5 text-sm text-white/70">
                  Après l'essai : dès {prixAnnuel} par mois en paiement annuel, résiliable depuis l'application.
                </p>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-6 p-8 text-center sm:p-12 lg:col-span-5">
              <p className="font-heading text-xl font-bold text-foreground">Téléchargez LockHACCP maintenant</p>
              <BlocApplication />
              <p className="text-sm text-muted-foreground">
                Vous préférez l'ordinateur ?{" "}
                <a href={SIGNUP_URL} className="font-semibold text-primary underline underline-offset-4">
                  Créez votre compte en ligne
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
