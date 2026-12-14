// /duerp-restaurant : générateur gratuit du document unique d'évaluation des
// risques professionnels (DUERP), du plan d'actions et de l'affiche d'accès.
import { ArrowRight, ClipboardList, FileCheck2, Megaphone, RefreshCw } from "lucide-react";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Surtitre, TITRE_H2 } from "@/components/design/elements";
import { GabaritGenerateur } from "@/components/generateurs/GabaritGenerateur";
import { allerAuQuestionnaire, ANCRE_QUESTIONNAIRE } from "@/lib/generateurs/ancre";
import { GENERATEURS_SITE } from "@/lib/generateurs/questionnaire";
import { faqJsonLd } from "@/lib/seo-jsonld";

const FAQ_DUERP = [
  {
    question: "Le DUERP est-il obligatoire pour un restaurant ?",
    answer:
      "Oui, dès le premier salarié, apprenti ou stagiaire compris (Code du travail, art. L. 4121-3 et R. 4121-1). L'employeur y transcrit l'évaluation des risques de chaque unité de travail et les actions de prévention. Sans salarié, il n'est pas exigé, mais il reste un bon outil pour faire le point sur vos risques.",
  },
  {
    question: "Quand faut-il mettre à jour le document unique ?",
    answer:
      "Au moins chaque année dans les entreprises d'au moins 11 salariés, et dans tous les cas lors d'un changement important (nouvel équipement, travaux, nouvelle organisation) ou quand un risque nouveau apparaît (art. R. 4121-2). La fiche de suivi des mises à jour, livrée avec le document, sert à garder la trace de chaque révision.",
  },
  {
    question: "Où le DUERP doit-il être tenu ?",
    answer:
      "Il est tenu à la disposition des salariés, du médecin du travail et de l'inspection du travail. Un avis indiquant comment le consulter doit être affiché à une place convenable et aisément accessible (art. R. 4121-4) : l'affiche « Où consulter le document unique » est fournie, déjà remplie.",
  },
  {
    question: "Combien de temps faut-il le conserver ?",
    answer:
      "Chaque version est conservée au moins 40 ans à compter de son élaboration (art. L. 4121-3-1). Gardez les anciennes versions avec la fiche de suivi.",
  },
  {
    question: "Le document généré est-il suffisant ?",
    answer:
      "Il donne une base adaptée à votre métier, à vos espaces de travail et à vos équipements, avec une cotation des risques et un plan d'actions. C'est à vous, employeur, de le relire, de le compléter avec ce que vous observez sur le terrain et d'y associer vos salariés.",
  },
];

const LIVRABLES = [
  { icone: FileCheck2, titre: "Le document unique", texte: "Une partie par espace de travail, chaque risque coté (gravité × probabilité), les mesures déjà en place et la synthèse des priorités." },
  { icone: ClipboardList, titre: "Le plan d'actions", texte: "Les actions à mener, sans doublon, avec une colonne pour le responsable, l'échéance et la date de réalisation." },
  { icone: Megaphone, titre: "L'affiche « Où consulter »", texte: "L'avis d'accès au document unique, rempli avec le lieu et la personne que vous indiquez." },
  { icone: RefreshCw, titre: "La fiche de mise à jour", texte: "Pour noter chaque révision : date, motif, ce qui a changé." },
];

const RISQUES_COURANTS = [
  ["Chutes de plain-pied", "Sols mouillés ou gras en cuisine et en plonge, passages encombrés."],
  ["Coupures", "Couteaux, trancheuse, mandoline, vaisselle cassée."],
  ["Brûlures", "Friteuse, fours, plaques, liquides chauds, vapeur."],
  ["Manutention", "Livraisons, sacs de farine, fûts, caisses de boissons."],
  ["Froid", "Chambres froides et congélateurs, allers-retours chaud-froid."],
  ["Charge de travail", "Coups de feu, horaires décalés, travail le soir et le week-end."],
];

const DuerpRestaurant = () => (
  <GabaritGenerateur
    g={GENERATEURS_SITE.duerp}
    seo={
      <Seo
        title="DUERP restaurant : document unique gratuit"
        description="Créez gratuitement le DUERP de votre restaurant : risques par espace de travail, cotation, plan d'actions et affiche d'accès. Document PDF par e-mail."
        path="/duerp-restaurant"
        jsonLd={faqJsonLd(FAQ_DUERP)}
      />
    }
    titre={<>Le document unique (DUERP) de votre restaurant, <span className="text-secondary">fait pour vos risques</span></>}
    accroche="Décrivez votre équipe, vos espaces de travail et vos équipements : vous recevez par e-mail votre document unique d'évaluation des risques, le plan d'actions et l'affiche d'accès, prêts à imprimer."
    points={["Environ 10 minutes", "PDF par e-mail", "Sans carte bancaire"]}
    titreQuestionnaire="Votre document unique"
    recapitulatif={(r) => (
      <>
        Votre document unique comptera <strong>{r.unites} parties</strong> et <strong>{r.risques} risques évalués</strong>
        {r.prioritaires > 0 && <>, dont <strong>{r.prioritaires} prioritaires</strong></>}, avec un plan de{" "}
        <strong>{r.actions} actions</strong>.
      </>
    )}
    libelleBouton="Recevoir mon document unique"
    libelleEnvoi="Préparation du document…"
    fin={{
      titre: "Votre document unique est prêt",
      telechargement: "Télécharger mon DUERP (.zip)",
      contenu: [
        "Le document unique d'évaluation des risques",
        "Le plan d'actions",
        "L'affiche « Où consulter le document unique »",
        "La fiche de suivi des mises à jour",
      ],
      etapes: [
        "Relisez le document avec vos salariés et complétez-le avec ce que vous observez.",
        "Datez et signez la page de garde.",
        "Affichez l'avis d'accès et rangez le document à l'endroit indiqué.",
        "Suivez le plan d'actions et notez chaque mise à jour sur la fiche de suivi.",
      ],
    }}
    faq={FAQ_DUERP}
    titreFaq="Questions fréquentes sur le DUERP"
  >
    <section className="py-20 lg:py-28">
      <div className="container mx-auto grid gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <article className="lg:col-span-6">
          <Surtitre>Ce que dit la loi</Surtitre>
          <h2 className={TITRE_H2}>Qu'est-ce que le document unique ?</h2>
          <p className="mt-6 text-lg leading-relaxed text-foreground">
            Le document unique d'évaluation des risques professionnels (DUERP) recense les risques auxquels vos
            salariés sont exposés, espace de travail par espace de travail, et les actions que vous prévoyez pour
            les réduire.
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Il est obligatoire dès le premier salarié, doit être mis à jour quand l'organisation change, tenu à la
            disposition des salariés et de l'inspection du travail, et conservé 40 ans. En cas de contrôle ou
            d'accident du travail, c'est l'un des premiers documents demandés.
          </p>
        </article>
        <dl className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
          {RISQUES_COURANTS.map(([titre, texte]) => (
            <div key={titre} className="rounded-2xl border border-border/80 bg-white/85 p-5">
              <dt className="font-heading font-bold text-foreground">{titre}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{texte}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>

    <section className="py-20 lg:py-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <Surtitre>Le résultat</Surtitre>
        <h2 className={`${TITRE_H2} max-w-3xl`}>Quatre documents, adaptés à votre établissement</h2>
        <ul className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {LIVRABLES.map(({ icone: Icone, titre, texte }) => (
            <li key={titre} className="rounded-3xl border border-border/80 bg-white/90 p-7">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1F2653] via-[#3B5798] to-[#5A96D0] text-white">
                <Icone className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-heading text-lg font-bold text-foreground">{titre}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{texte}</p>
            </li>
          ))}
        </ul>
        <div className="mt-12">
          <Button variant="hero" size="xl" asChild className="group">
            <a href={`#${ANCRE_QUESTIONNAIRE}`} onClick={allerAuQuestionnaire}>
              Créer mon DUERP gratuitement
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  </GabaritGenerateur>
);

export default DuerpRestaurant;
