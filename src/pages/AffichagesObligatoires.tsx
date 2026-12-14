// /affichages-obligatoires-restaurant : générateur gratuit du pack
// d'affichages obligatoires (clients et salariés) et du kit d'ouverture.
// La liste des affichages vient du référentiel validé (AFFICHAGES_PUBLICS).
import { ArrowRight, ExternalLink, FileText, Store, Users } from "lucide-react";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Surtitre, TITRE_H2 } from "@/components/design/elements";
import { GabaritGenerateur } from "@/components/generateurs/GabaritGenerateur";
import { allerAuQuestionnaire, ANCRE_QUESTIONNAIRE } from "@/lib/generateurs/ancre";
import { AFFICHAGES_PUBLICS, type AffichagePublic } from "@/lib/generateurs/genere/affichages_publics";
import { GENERATEURS_SITE } from "@/lib/generateurs/questionnaire";
import { faqJsonLd } from "@/lib/seo-jsonld";

const FAQ_AFFICHAGES = [
  {
    question: "Quels affichages sont obligatoires dans un restaurant ?",
    answer:
      "Côté clients : les prix (carte et boissons), l'information sur les allergènes, l'origine des viandes bovines servies, l'interdiction de fumer et, si vous servez de l'alcool, la protection des mineurs. Côté salariés, dès le premier : les coordonnées de l'inspection du travail et du médecin du travail, les horaires collectifs, l'égalité de rémunération, le harcèlement, entre autres. La liste exacte dépend de votre activité : le questionnaire ne garde que ce qui vous concerne.",
  },
  {
    question: "Le tableau des allergènes doit-il être affiché ?",
    answer:
      "L'information sur les 14 allergènes doit être accessible au client sans qu'il ait à la demander : par écrit, sur la carte ou sur un tableau. Si vous ajoutez vos plats dans le questionnaire, le tableau sort déjà rempli ; sinon vous recevez un tableau vierge à compléter.",
  },
  {
    question: "Que contient le kit d'ouverture ?",
    answer:
      "Un document à lire en premier : où placer chaque affiche, les références des textes, et la liste des documents à tenir à disposition (registre du personnel, document unique, Plan de Maîtrise Sanitaire…) qui ne s'affichent pas mais qui sont demandés lors d'un contrôle.",
  },
  {
    question: "Les affiches sont-elles vraiment gratuites ?",
    answer:
      "Oui. Vous répondez au questionnaire, vous recevez les PDF par e-mail et vous les imprimez vous-même. Aucune carte bancaire n'est demandée.",
  },
  {
    question: "Que faire si ma situation change ?",
    answer:
      "Refaites le pack : vos réponses sont gardées dans votre navigateur. Pensez-y quand vous embauchez votre premier salarié, quand vous commencez à servir de l'alcool ou quand votre carte change.",
  },
];

function CarteAffichage({ a }: { a: AffichagePublic }) {
  return (
    <li className="rounded-2xl border border-border/80 bg-white/90 p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-heading text-lg font-bold text-foreground">{a.titre}</h3>
        <span className={a.obligatoire
          ? "shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary"
          : "shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground"}>
          {a.obligatoire ? "Obligatoire" : "Conseillé"}
        </span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a.ouAfficher}</p>
      <a href={a.lien} target="_blank" rel="noopener noreferrer"
        className="mt-3 inline-flex items-start gap-1.5 text-xs font-medium text-primary hover:underline">
        <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{a.reference}</span>
      </a>
    </li>
  );
}

const AffichagesObligatoires = () => {
  const clients = AFFICHAGES_PUBLICS.filter((a) => a.public === "clients");
  const personnel = AFFICHAGES_PUBLICS.filter((a) => a.public === "personnel");

  return (
    <GabaritGenerateur
      g={GENERATEURS_SITE.affichages}
      seo={
        <Seo
          title="Affichages obligatoires restaurant : pack gratuit"
          description="Les affichages obligatoires de votre restaurant, déjà remplis : allergènes, prix, origine des viandes, affiches salariés et kit d'ouverture. Gratuit."
          path="/affichages-obligatoires-restaurant"
          jsonLd={faqJsonLd(FAQ_AFFICHAGES)}
        />
      }
      titre={<>Les affichages obligatoires de votre restaurant, <span className="text-secondary">prêts à imprimer</span></>}
      accroche="Répondez à quelques questions sur votre établissement : vous recevez par e-mail les affiches pour vos clients et pour vos salariés, déjà remplies, avec un kit d'ouverture qui dit où placer chacune."
      points={["Environ 5 minutes", "PDF par e-mail", "Sans carte bancaire"]}
      titreQuestionnaire="Vos affichages obligatoires"
      recapitulatif={(r) => (
        <>
          Votre pack contiendra <strong>{r.affiches} affiches</strong> ({r.clients} pour vos clients
          {r.salaries > 0 && <>, {r.salaries} pour vos salariés</>}) et le <strong>kit d'ouverture</strong>.
        </>
      )}
      libelleBouton="Recevoir mes affiches"
      libelleEnvoi="Préparation des affiches…"
      fin={{
        titre: "Vos affichages obligatoires sont prêts",
        telechargement: "Télécharger mes affiches (.zip)",
        contenu: [
          "Le kit d'ouverture, à lire en premier",
          "Les affiches pour vos clients",
          "Les affiches pour vos salariés, si vous en avez",
        ],
        etapes: [
          "Lisez le kit d'ouverture : il dit où placer chaque affiche.",
          "Imprimez les affiches en A4, en couleur si possible.",
          "Affichez-les aux endroits indiqués, lisibles depuis l'entrée ou la salle.",
          "Refaites le pack quand votre carte ou votre équipe change.",
        ],
      }}
      faq={FAQ_AFFICHAGES}
      titreFaq="Questions fréquentes sur les affichages"
    >
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Surtitre>La liste complète</Surtitre>
          <h2 className={`${TITRE_H2} max-w-3xl`}>Ce qu'un restaurant doit afficher</h2>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-muted-foreground">
            Voici tous les affichages que le générateur sait préparer, avec le texte qui les impose. Le vôtre ne
            garde que ceux qui concernent votre activité : un glacier sans salarié n'a pas les mêmes obligations
            qu'un bar de dix personnes.
          </p>

          <div className="mt-12 grid gap-12 lg:grid-cols-2">
            <div>
              <h3 className="flex items-center gap-3 font-heading text-xl font-bold text-foreground">
                <Store className="h-6 w-6 text-primary" aria-hidden="true" /> Pour vos clients ({clients.length})
              </h3>
              <ul className="mt-5 space-y-3">{clients.map((a) => <CarteAffichage key={a.id} a={a} />)}</ul>
            </div>
            <div>
              <h3 className="flex items-center gap-3 font-heading text-xl font-bold text-foreground">
                <Users className="h-6 w-6 text-primary" aria-hidden="true" /> Pour vos salariés ({personnel.length})
              </h3>
              <ul className="mt-5 space-y-3">{personnel.map((a) => <CarteAffichage key={a.id} a={a} />)}</ul>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[hsl(211_100%_13%)] py-20 text-white lg:py-24">
        <div className="container relative mx-auto grid gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-secondary">Le kit d'ouverture</p>
            <h2 className="font-heading text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.06] tracking-[-0.03em]">
              Ce qui ne s'affiche pas, mais qu'on vous demandera
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-white/75">
              Registre du personnel, document unique d'évaluation des risques, Plan de Maîtrise Sanitaire, licence
              de débit de boissons, attestation de formation à l'hygiène… Le kit d'ouverture liste les documents à
              tenir prêts pour un contrôle, selon vos réponses.
            </p>
          </div>
          <ul className="space-y-3 lg:col-span-5 lg:col-start-8">
            {["Où placer chaque affiche", "Les documents à tenir à disposition", "Les références des textes, pour vérifier"].map((t) => (
              <li key={t} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                <FileText className="h-5 w-5 shrink-0 text-secondary" aria-hidden="true" /> {t}
              </li>
            ))}
            <li className="pt-4">
              <Button variant="accent" size="lg" asChild className="group">
                <a href={`#${ANCRE_QUESTIONNAIRE}`} onClick={allerAuQuestionnaire}>
                  Créer mes affiches gratuitement
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </a>
              </Button>
            </li>
          </ul>
        </div>
      </section>
    </GabaritGenerateur>
  );
};

export default AffichagesObligatoires;
