import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Gift, MessageCircleQuestion, Monitor, Package, Video, ShieldCheck, Smartphone, SprayCan, Tablet, Tag, Thermometer, WifiOff } from "lucide-react";
import { Link } from "react-router-dom";
import { Seo } from "@/components/Seo";
import { FaqSection, type FaqItem } from "@/components/FaqSection";
import { TrustBadges } from "@/components/TrustBadges";
import { RelatedLinks } from "@/components/RelatedLinks";
import { BlocApplication } from "@/components/BlocApplication";
import { TOUTES_FONCTIONNALITES } from "@/lib/fonctionnalites-liens";
import { breadcrumbJsonLd, faqJsonLd, softwareAppJsonLd } from "@/lib/seo-jsonld";
import { useMaintenant } from "@/hooks/useMaintenant";
import { formatPriceEUR, formatPrixHT, getActivePricing, prixApresRemiseDemo, RELECTURES_IA_PAR_MOIS, REMISE_DEMO_POURCENT } from "@/lib/launch";
import { CHEMIN_MATERIEL, equipement, loyer } from "@/lib/materiel";
import { FormulaireDemo } from "@/components/FormulaireDemo";
import { mensuelEquivalent } from "@/lib/tarifs-affichage";
import { SIGNUP_URL } from "@/lib/links";
import CTASection from "@/components/CTASection";
import { Accent, CarteIllustration, Surtitre, TITRE_H2, TelephoneHero } from "@/components/design/elements";
import { VIDEOS_APP } from "@/lib/videos-app";
import { EcransApplication } from "@/components/EcransApplication";
import { SectionComparatif } from "@/components/SectionsContenu";
import { LIEN_APP_STORE, LIEN_GOOGLE_PLAY } from "@/lib/app-store";

/** Tout ce qui est compris dans l'abonnement (repris de la page Tarifs). */
const INCLUS = [
  "Relevés de température, avec rappels",
  "Contrôle à réception et traçabilité",
  "Plan de nettoyage, avec rappels",
  "Huiles de friture et check-lists",
  "Production et impression d'étiquettes",
  "Historique complet et rapport de contrôle DDPP",
];

function faqs(prixAnnuel: string, prixMensuel: string): FaqItem[] {
  return [
    {
      question: "Combien coûte l'application HACCP ?",
      answer: `${prixAnnuel} par mois et par établissement en paiement annuel, ou ${prixMensuel} au mois, toutes fonctionnalités incluses. L'essai est de 14 jours, sans carte bancaire et sans engagement. Le code promo remis à la fin d'une démonstration donne −${REMISE_DEMO_POURCENT} % à vie sur l'abonnement.`,
    },
    {
      question: `Comment obtenir −${REMISE_DEMO_POURCENT} % à vie sur l'abonnement ?`,
      answer: `En demandant une démonstration gratuite. Elle dure 30 minutes, en visio, et à la fin vous recevez un code promo de −${REMISE_DEMO_POURCENT} % à vie : la remise s'applique à votre abonnement tant qu'il reste actif. Vous saisissez le code au moment de vous abonner, après vos 14 jours d'essai gratuit.`,
    },
    {
      question: "Comment se passe la démonstration de l'application ?",
      answer:
        "Vous remplissez le formulaire de cette page, nous vous recontactons sous 24 h pour fixer un créneau, puis vous recevez un lien Google Meet. La démonstration dure environ 30 minutes, sur les vrais écrans de l'application et sur votre cas : vos frigos, vos zones de nettoyage, vos réceptions. Elle est gratuite et ne vous engage à rien.",
    },
    ...FAQS,
  ];
}

const FAQS: FaqItem[] = [
  {
    question: "Qu'est-ce qu'une application HACCP ?",
    answer:
      "C'est une application qui remplace les fiches papier de vos autocontrôles HACCP : relevés de température, plan de nettoyage, contrôle à réception, traçabilité, étiquettes. Chaque contrôle est daté et signé, et l'historique est prêt pour l'inspecteur. Ces fiches font partie de votre Plan de Maîtrise Sanitaire (PMS), le dossier d'hygiène de l'établissement.",
  },
  {
    question: "Existe-t-il une application HACCP gratuite ?",
    answer:
      "Le Plan de Maîtrise Sanitaire de LockHACCP est gratuit, et l'application s'essaie 14 jours sans engagement et sans carte bancaire. Ensuite, l'application est payante, avec un prix affiché sur le site. Méfiez-vous des applications « gratuites » qui facturent la mise en place, le matériel ou chaque établissement supplémentaire : comparez le coût total sur un an.",
  },
  {
    question: "L'application HACCP fonctionne-t-elle sur tablette et sur ordinateur ?",
    answer:
      "Oui. LockHACCP s'installe sur iPhone et Android, et s'utilise aussi depuis un navigateur sur tablette ou ordinateur. Chaque membre de l'équipe a son code personnel, pour que chaque contrôle soit signé par la bonne personne. Une tablette protégée pour la cuisine est proposée en location, en option.",
  },
  {
    question: "L'application HACCP fonctionne-t-elle sans réseau ?",
    answer:
      "Oui. L'application fonctionne hors connexion : vous pouvez faire vos relevés de température ou valider le nettoyage dans une chambre froide, une réserve en sous-sol ou une cuisine où le réseau passe mal.",
  },
  {
    question: "Où sont hébergées les données de l'application ?",
    answer:
      "Dans l'Union européenne, conformément au RGPD. Vos relevés et votre historique restent consultables et exportables en PDF pour un contrôle.",
  },
  {
    question: "Le PMS est-il gratuit ?",
    answer:
      "Oui, le générateur de PMS de LockHACCP est gratuit. Vous répondez à un questionnaire de moins de 3 minutes et vous recevez un dossier adapté à votre établissement : tableau HACCP, plan de nettoyage, procédures et fiches de traçabilité, prêts à imprimer.",
  },
  {
    question: "Faut-il l'application pour utiliser le PMS ?",
    answer:
      "Non. Le dossier s'imprime et se remplit à la main. L'application remplace simplement les fiches papier : relevés sur téléphone ou tablette, rappels, photos des étiquettes et historique consultable.",
  },
  {
    question: "Comment choisir une application HACCP ?",
    answer:
      "Comparez le prix affiché par mois et par établissement, la durée d'essai, l'engagement, le matériel imposé ou non, la présence d'un PMS adapté à votre établissement et l'aide au paramétrage. LockHACCP propose un PMS personnalisé gratuit, le paramétrage de l'application offert, sans engagement ni matériel imposé. Notre comparatif détaille les solutions du marché.",
  },
  {
    question: "Quelle différence entre le PMS gratuit et l'application ?",
    answer:
      "Le PMS gratuit est le dossier documentaire : il décrit ce qu'il faut faire. L'application sert à le faire vivre au quotidien et à garder la preuve de chaque contrôle.",
  },
  {
    question: "Combien de temps puis-je essayer l'application ?",
    answer:
      "L'essai est de 14 jours, sans engagement et sans carte bancaire. Il démarre le jour où vous créez votre compte. Si vous avez d'abord créé votre PMS gratuit sur le site avec la même adresse e-mail, l'application est paramétrée automatiquement à partir de votre PMS.",
  },
];

const POINTS = [
  { icone: Thermometer, texte: "Relevés de température avec rappels chaque matin, limite de 4 °C affichée et actions correctives", lien: "/fonctionnalites/temperatures" },
  { icone: SprayCan, texte: "Plan de nettoyage par zone, tâches validées et signées", lien: "/fonctionnalites/nettoyage" },
  { icone: Package, texte: "Contrôle à réception des marchandises et traçabilité des produits en photo, export PDF", lien: "/fonctionnalites/receptions" },
  { icone: Tag, texte: "Étiquettes de production (DLC, lot, allergènes), huiles de friture et check-lists d'ouverture et de fermeture", lien: "/fonctionnalites/etiquettes" },
];

/** Appareils et usages, illustrés (contenu repris du texte de la section). */
const APPAREILS = [
  { icone: Smartphone, titre: "iPhone et Android", texte: "Le commis valide le nettoyage" },
  { icone: Tablet, titre: "Tablette de cuisine", texte: "Le second fait les relevés" },
  { icone: Monitor, titre: "Ordinateur", texte: "Le gérant consulte l'historique" },
  { icone: WifiOff, titre: "Sans réseau", texte: "Chambre froide, réserve en sous-sol" },
];

/** Ce que l'inspecteur demande à voir (repris du texte de la section). */
const ATTENDUS_INSPECTEUR = [
  "La température à ne pas dépasser, à chaque relevé",
  "L'action corrective quand un relevé dépasse",
  "La preuve que le nettoyage est fait",
  "L'origine de chaque produit",
];

const LIEN = "font-semibold text-primary underline underline-offset-4";

/** Ancre de la section « démo » : tous les boutons de démo de la page y mènent. */
const ANCRE_DEMO = "demo";

/** Ce que la démo apporte (affiché à gauche du formulaire). */
const POINTS_DEMO = [
  { icone: Video, titre: "30 minutes en visio", texte: "Sur Google Meet, depuis un téléphone ou un ordinateur. Rien à installer." },
  { icone: Thermometer, titre: "Sur votre cuisine", texte: "Vos frigos, vos zones de nettoyage, vos réceptions : nous montrons ce qui vous concerne." },
  { icone: MessageCircleQuestion, titre: "Vos questions sur le contrôle", texte: "Avec un formateur en hygiène alimentaire, qui sait ce que l'inspecteur demande à voir." },
];

const ApplicationPms = () => {
  const maintenant = useMaintenant();
  const tarif = getActivePricing(maintenant);
  const prixAnnuel = formatPrixHT(mensuelEquivalent(tarif.mainYearly));
  const prixMensuel = formatPrixHT(tarif.mainMonthly);
  const listeFaq = faqs(prixAnnuel, prixMensuel);
  // Prix au mois après le code promo de la démo, arrondi à l'euro : toujours annoncé avec « environ ».
  const prixAvecCode = formatPrixHT(prixApresRemiseDemo(tarif.mainMonthly));

  return (
    <div className="min-h-screen">
      <Seo
        title="Application HACCP pour restaurant : prix et essai gratuit"
        description={`Application HACCP sur iPhone, Android et tablette : températures, nettoyage, traçabilité, étiquettes DLC. Dès ${prixAnnuel}/mois en annuel, essai gratuit 14 jours.`}
        path="/application-pms"
        jsonLd={[
          softwareAppJsonLd(maintenant),
          breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: "Application HACCP", path: "/application-pms" }]),
          faqJsonLd(listeFaq),
        ]}
      />
      <Navbar />

      <main>
        {/* En-tête : le téléphone montre la visite de l'application */}
        <section className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-12 lg:gap-10">
              <div className="text-center lg:col-span-7 lg:text-left">
                <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/70 px-4 py-1.5 text-sm font-semibold text-primary shadow-sm">
                  <Smartphone className="h-4 w-4" />
                  iPhone, Android, tablette et ordinateur
                </p>
                <h1 className="font-heading text-[clamp(2.3rem,5.4vw,4.3rem)] font-extrabold leading-[1.04] tracking-[-0.035em] text-foreground">
                  L'<Accent>application HACCP</Accent> pour restaurants et métiers de bouche
                </h1>
                <p className="mx-auto mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl lg:mx-0">
                  Vos autocontrôles HACCP sur téléphone ou tablette : relevés de température, nettoyage, réception et
                  traçabilité au quotidien, avec un historique prêt pour le contrôle. Nous vous la montrons en 30 minutes,
                  sur votre cas.
                </p>
                <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                  <Button variant="hero" size="xl" asChild className="group">
                    <a href={`#${ANCRE_DEMO}`}>
                      Demander ma démo gratuite
                      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </a>
                  </Button>
                  <Button variant="heroOutline" size="xl" asChild>
                    <a href={SIGNUP_URL}>Essayer 14 jours gratuitement</a>
                  </Button>
                </div>
                <p className="mx-auto mt-5 inline-flex max-w-xl items-start gap-2 rounded-2xl bg-secondary-light px-4 py-2.5 text-left text-sm font-semibold text-secondary-texte lg:mx-0">
                  <Gift className="mt-0.5 h-4 w-4 shrink-0" />
                  À la fin de la démo, vous recevez un code promo de −{REMISE_DEMO_POURCENT} % à vie sur votre abonnement.
                </p>
                <p className="mt-6 text-foreground">
                  <span className="font-heading text-2xl font-extrabold text-primary">Dès {prixAnnuel}/mois</span>{" "}
                  <span className="text-muted-foreground">en annuel · 14 jours d'essai gratuit, sans carte bancaire</span>
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                  <a href={LIEN_APP_STORE} target="_blank" rel="noreferrer" aria-label="Télécharger dans l'App Store">
                    <img src="/badges/app-store.svg" alt="Télécharger dans l'App Store" width={152} height={48} className="h-11 w-auto" />
                  </a>
                  <a href={LIEN_GOOGLE_PLAY} target="_blank" rel="noreferrer" aria-label="Disponible sur Google Play">
                    <img src="/badges/google-play.png" alt="Disponible sur Google Play" width={161} height={48} className="h-11 w-auto" />
                  </a>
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

        <section className="border-y border-border/70 bg-white/60 py-8">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <TrustBadges />
          </div>
        </section>

        {/* Objectif de la page : la demande de démo, avec le code promo remis à la fin */}
        <section id={ANCRE_DEMO} className="scroll-mt-24 pt-20 lg:pt-28">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            {/* Sur téléphone : le titre, puis le formulaire, puis le détail. Sur grand écran : le formulaire à droite. */}
            <div className="grid grid-cols-1 items-start gap-x-14 gap-y-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
              <div className="lg:col-span-5 lg:row-start-1">
                <Surtitre>Démo gratuite</Surtitre>
                <h2 className={TITRE_H2}>Voyez l'application sur votre cas, en 30 minutes</h2>
                <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
                  Une démonstration en visio, sur les vrais écrans de l'application, centrée sur votre établissement. Gratuite
                  et sans engagement.
                </p>
              </div>
              <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
                <FormulaireDemo
                  page="/application-pms"
                  niveauTitre="h3"
                  titre="Demandez votre démo gratuite"
                  texte="Remplissez le formulaire : nous vous recontactons sous 24 h pour fixer un créneau qui vous convient."
                />
              </div>
              <div className="lg:col-span-5 lg:row-start-2">
                <ul className="space-y-3">
                  {POINTS_DEMO.map(({ icone: Icone, titre, texte }) => (
                    <li key={titre} className="flex items-start gap-4 rounded-2xl border border-border/80 bg-white/85 p-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                        <Icone className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-heading font-bold text-foreground">{titre}</h3>
                        <p className="mt-0.5 text-sm text-muted-foreground">{texte}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 rounded-2xl bg-secondary p-5 text-secondary-foreground">
                  <p className="flex items-center gap-2 font-heading text-lg font-extrabold">
                    <Gift className="h-5 w-5" />
                    −{REMISE_DEMO_POURCENT} % à vie à la fin de la démo
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-secondary-foreground/85">
                    Vous recevez un code promo valable sur votre abonnement tant qu'il reste actif : environ {prixAvecCode} par
                    mois au lieu de {prixMensuel}.
                  </p>
                </div>
                <p className="mt-5 text-sm text-muted-foreground">
                  Vous préférez découvrir l'application seul ?{" "}
                  <a href={SIGNUP_URL} className={LIEN}>
                    Essayer 14 jours gratuitement
                  </a>
                  , sans carte bancaire.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Les écrans de l'application : vraies captures */}
        <section className="pt-20 lg:pt-28">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-12 max-w-3xl text-center">
              <Surtitre>Les écrans</Surtitre>
              <h2 className={TITRE_H2}>L'application HACCP en images</h2>
              <p className="mt-5 text-lg text-muted-foreground">Les vrais écrans de l'application, tels que votre équipe les utilise en cuisine.</p>
            </div>
            <EcransApplication />
          </div>
        </section>

        {/* Ce que fait l'application */}
        <section className="py-20 lg:py-28">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-12 lg:items-end">
              <h2 className={`${TITRE_H2} lg:col-span-6`}>Ce que fait l'application HACCP</h2>
              <p className="text-lg leading-relaxed text-muted-foreground lg:col-span-6">
                Votre Plan de Maîtrise Sanitaire décrit ce qu'il faut faire. L'application sert à le faire chaque jour et à
                en garder la trace, sans fiches papier à remplir, classer et retrouver le jour d'un contrôle.
              </p>
            </div>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {POINTS.map(({ icone: Icone, texte, lien }) => (
                <li key={texte}>
                  <Link
                    to={lien}
                    className="group flex h-full items-start gap-5 rounded-3xl border border-border/80 bg-white/85 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:bg-white hover:shadow-[0_24px_50px_-24px_hsl(211_100%_20%/0.35)]"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-light text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-white">
                      <Icone className="h-6 w-6" />
                    </span>
                    <span className="pt-1 text-lg leading-relaxed text-foreground">{texte}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Prix : l'annuel en avant */}
        <section className="py-12 lg:py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 overflow-hidden rounded-[2rem] border border-border/80 bg-white/90 shadow-[0_30px_70px_-45px_hsl(211_100%_20%/0.45)] lg:grid-cols-2">
              <div className="relative overflow-hidden bg-primary p-8 text-white sm:p-12">
                <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-secondary/30 blur-3xl" />
                <div className="relative">
                  <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-secondary">Le prix</p>
                  <h2 className="font-heading text-[clamp(1.9rem,3.6vw,2.8rem)] font-extrabold leading-[1.08] tracking-[-0.03em]">
                    Tarif de l'application HACCP
                  </h2>
                  <p className="mt-6 flex items-baseline gap-2">
                    <span className="font-heading text-5xl font-extrabold tracking-tight">{formatPriceEUR(mensuelEquivalent(tarif.mainYearly))}</span>
                    <span className="text-white/75">HT/mois et par établissement, en paiement annuel</span>
                  </p>
                  <p className="mt-4 leading-relaxed text-white/80">
                    {formatPrixHT(tarif.mainYearly)} par an et par établissement, toutes fonctionnalités incluses ({tarif.annualDiscountLabel}),
                    ou {formatPrixHT(tarif.mainMonthly)} au mois. Chaque établissement supplémentaire :{" "}
                    {formatPrixHT(mensuelEquivalent(tarif.extraYearly))} par mois en annuel, ou {formatPrixHT(tarif.extraMonthly)} au mois.
                    Sans engagement, résiliable depuis l'application, sans frais caché.
                  </p>
                  <p className="mt-5 flex items-start gap-2.5 rounded-2xl bg-white/10 p-4 text-sm leading-relaxed text-white/90">
                    <Gift className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                    <span>
                      <strong className="font-bold text-white">−{REMISE_DEMO_POURCENT} % à vie avec le code promo remis à la fin de la démo</strong> :
                      environ {prixAvecCode} par mois au lieu de {prixMensuel}, tant que l'abonnement reste actif.
                    </span>
                  </p>
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <Button variant="accent" size="lg" asChild className="group">
                      <a href={`#${ANCRE_DEMO}`}>
                        Demander ma démo gratuite
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </a>
                    </Button>
                    <Button size="lg" asChild className="border-2 border-white/25 bg-white/10 text-white hover:bg-white/20">
                      <a href={SIGNUP_URL}>Essayer 14 jours gratuitement</a>
                    </Button>
                  </div>
                  <p className="mt-5 text-sm">
                    <Link to="/tarifs" className="font-semibold text-white underline underline-offset-4">
                      Voir tous les tarifs
                    </Link>
                  </p>
                </div>
              </div>
              <div className="p-8 sm:p-12">
                <p className="font-heading text-lg font-bold text-foreground">Tout est compris dans l'abonnement</p>
                <ul className="mt-6 space-y-3">
                  {INCLUS.map((t) => (
                    <li key={t} className="flex items-start gap-3 text-foreground">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-light">
                        <Check className="h-3.5 w-3.5 text-primary" strokeWidth={3} />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
                <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-border/80 pt-6 text-sm text-foreground">
                  {["Sans engagement", "Paramétrage offert", "Données hébergées en Europe"].map((t) => (
                    <li key={t} className="flex items-center gap-1.5">
                      <Check className="h-4 w-4 text-secondary" strokeWidth={3} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <SectionComparatif
          titre="Fiches papier, tableur ou application HACCP : le comparatif"
          intro="Les trois supports sont acceptés lors d'un contrôle sanitaire. Voici ce qui change au quotidien."
          lignes={[
            { critere: "Rappel des contrôles", papier: "Aucun : la fiche attend qu'on y pense.", application: "Une notification chaque matin, selon vos jours d'ouverture." },
            { critere: "Qui a fait le contrôle", papier: "Des initiales, rarement l'heure exacte.", application: "Code personnel : date, heure et auteur enregistrés." },
            { critere: "Écart de température", papier: "À noter dans la marge, souvent oublié.", application: "Mesure corrective demandée dès que la limite est dépassée." },
            { critere: "Réceptions et traçabilité", papier: "Bons de livraison à classer, étiquettes perdues.", application: "Bon de livraison lu automatiquement, photos jointes." },
            { critere: "Le jour du contrôle", papier: "Retrouver les bonnes fiches dans le classeur.", application: "Historique consultable en quelques secondes, export PDF." },
            { critere: "Sans réseau", papier: "Oui.", application: "Oui, l'application fonctionne hors connexion." },
            { critere: "Coût", papier: "Impression des fiches, temps de saisie.", application: `Dès ${prixAnnuel}/mois en annuel, 14 jours d'essai gratuit.` },
          ]}
        />

        {/* Sur téléphone, tablette ou ordinateur */}
        <section className="py-20 lg:py-28">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
              <div>
                <Surtitre>Pour toute l'équipe</Surtitre>
                <h2 className={TITRE_H2}>Sur téléphone, tablette ou ordinateur</h2>
                <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
                  <p>
                    L'application s'installe sur iPhone et Android, et s'utilise aussi depuis un navigateur. Le commis valide
                    le nettoyage sur son téléphone, le second fait les relevés sur la tablette de la cuisine, le gérant
                    consulte l'historique depuis son ordinateur. Chacun a son code personnel : chaque contrôle est signé par
                    la personne qui l'a fait. L'application fonctionne aussi sans réseau, dans une chambre froide ou une
                    réserve en sous-sol.
                  </p>
                  <p className="text-base">
                    Aucun matériel n'est imposé. Si vous le souhaitez, les{" "}
                    <Link to="/fonctionnalites/etiquettes" className={LIEN}>étiquettes DLC</Link>{" "}
                    s'impriment sur une étiqueteuse Brother, Zebra ou Epson, les{" "}
                    <Link to="/capteurs-connectes" className={LIEN}>capteurs de température connectés</Link>{" "}
                    sont proposés à l'achat ou en location, comme une étiqueteuse ({formatPrixHT(equipement("etiqueteuse").achat)}, ou{" "}
                    {formatPrixHT(loyer(equipement("etiqueteuse").location, "annuel").parMois)}/mois en location annuelle) et une
                    tablette protégée pour la cuisine ({formatPrixHT(equipement("tablette").achat)}, ou{" "}
                    {formatPrixHT(loyer(equipement("tablette").location, "annuel").parMois)}/mois) :{" "}
                    <Link to={CHEMIN_MATERIEL} className={LIEN}>voir le matériel</Link>. L'offre
                    inclut {RELECTURES_IA_PAR_MOIS} lectures par intelligence artificielle par mois pour lire automatiquement
                    étiquettes et bons de livraison. Les données sont hébergées dans l'Union européenne.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {APPAREILS.map(({ icone: Icone, titre, texte }, i) => (
                  <CarteIllustration key={titre} className={`!p-6 ${i % 2 === 1 ? "translate-y-6" : ""}`}>
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                        i === 3 ? "bg-secondary-light text-secondary-texte" : "bg-primary-light text-primary"
                      }`}
                    >
                      <Icone className="h-6 w-6" />
                    </span>
                    <p className="mt-5 font-heading text-lg font-bold leading-tight text-foreground">{titre}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{texte}</p>
                  </CarteIllustration>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Conçue avec un formateur en hygiène : bande bleu nuit, comme le « moment contrôle » de l'accueil */}
        <section className="relative overflow-hidden bg-[hsl(211_100%_13%)] py-20 text-white lg:py-28">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div className="absolute -left-40 top-0 h-[28rem] w-[28rem] rounded-full bg-primary/40 blur-3xl" />
            <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-secondary/20 blur-3xl" />
          </div>
          <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-7">
                <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-secondary">Le contrôle sanitaire</p>
                <h2 className="font-heading text-[clamp(1.9rem,3.8vw,3rem)] font-extrabold leading-[1.06] tracking-[-0.03em]">
                  Une application conçue avec un formateur en hygiène
                </h2>
                <div className="mt-6 space-y-4 text-lg leading-relaxed text-white/75">
                  <p>
                    LockHACCP a été créée par{" "}
                    <Link to="/auteur/alan-touati" className="font-semibold text-white underline underline-offset-4">
                      Alan Touati
                    </Link>
                    , formateur en hygiène alimentaire chez SF FORMATION. Les écrans suivent ce que l'inspecteur de la DDPP
                    demande à voir : la température à ne pas dépasser, l'action corrective quand un relevé dépasse, la preuve
                    que le nettoyage est fait, l'origine de chaque produit.
                  </p>
                  <p>
                    LockHACCP est à la fois une application mobile et un logiciel en ligne : la présentation complète du{" "}
                    <Link to="/" className="font-semibold text-white underline underline-offset-4">
                      logiciel HACCP pour restaurateurs
                    </Link>{" "}
                    est sur notre page d'accueil.
                  </p>
                </div>
              </div>
              <div className="lg:col-span-5">
                <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-7 sm:p-8">
                  <p className="flex items-center gap-2 text-sm font-semibold text-white/90">
                    <ShieldCheck className="h-5 w-5 text-secondary" />
                    Ce que l'inspecteur demande à voir
                  </p>
                  <ol className="mt-6">
                    {ATTENDUS_INSPECTEUR.map((t, i) => (
                      <li key={t} className="flex items-center gap-4 border-b border-white/10 py-4 last:border-0">
                        <span className="font-heading text-sm font-extrabold tabular-nums text-secondary">{String(i + 1).padStart(2, "0")}</span>
                        <span className="text-white/90">{t}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PMS gratuit et essai */}
        <section className="py-20 lg:py-28">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <Surtitre>Par où commencer</Surtitre>
                <h2 className={TITRE_H2}>Commencez par votre PMS gratuit</h2>
                <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted-foreground">
                  <p>
                    Répondez à un questionnaire de moins de 3 minutes : vous recevez un PMS personnalisé à votre
                    établissement, avec tableau HACCP, plan de nettoyage, procédures et fiches de traçabilité,
                    prêts à imprimer. Réalisé avec l'expertise de SF FORMATION, organisme de formation à l'hygiène
                    alimentaire.
                  </p>
                  <p>
                    Un PMS qui n'est pas adapté à votre cuisine ne sert à rien le jour du contrôle : c'est pourquoi le vôtre
                    est construit à partir de vos zones, de vos équipements et de votre activité. Le paramétrage de
                    l'application est offert.
                  </p>
                </div>
                <Button variant="hero" size="lg" asChild className="group mt-8">
                  <Link to="/plan-de-maitrise-sanitaire">
                    Créer mon PMS gratuit
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <ul className="mt-8 space-y-2 border-t border-border/80 pt-6 text-sm text-muted-foreground">
                  <li>
                    Vous comparez les outils ? Voyez notre{" "}
                    <Link to="/blog/logiciel-pms-gratuit-comparatif" className={LIEN}>comparatif des logiciels PMS gratuits</Link>.
                  </li>
                  <li>
                    Pas sûr de la différence entre les deux notions ?{" "}
                    <Link to="/blog/difference-pms-haccp" className={LIEN}>PMS et HACCP : quelle différence ?</Link>
                  </li>
                  <li>
                    Vous voulez d'abord comprendre le dossier ? Lisez notre{" "}
                    <Link to="/plan-de-maitrise-sanitaire" className={LIEN}>guide du Plan de Maîtrise Sanitaire</Link>.
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <div className="relative overflow-hidden rounded-[2rem] bg-secondary p-7 text-secondary-foreground sm:p-9">
                  <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/25 blur-3xl" />
                  <div className="relative">
                    <p className="inline-flex items-center gap-2 rounded-full bg-white/35 px-4 py-1 text-sm font-semibold">
                      <Gift className="h-4 w-4" /> Essai
                    </p>
                    <h2 className="mt-5 font-heading text-2xl font-extrabold leading-tight sm:text-3xl">
                      Votre PMS paramètre l'application pour vous
                    </h2>
                    <p className="mt-4 leading-relaxed text-secondary-foreground/85">
                      L'essai de l'application est de 14 jours, sans engagement et sans carte bancaire. Il démarre le jour où
                      vous créez votre compte. Créez-le avec la même adresse e-mail que votre PMS gratuit : les réponses de
                      votre PMS sont reprises automatiquement pour paramétrer l'application.
                    </p>
                    <div className="mt-7 rounded-2xl bg-white p-5">
                      <BlocApplication />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <FaqSection items={listeFaq} title="Questions sur l'application HACCP" />

        <CTASection
          titre="Prêt à voir l'application HACCP sur votre cas ?"
          texte={`Demandez votre démonstration gratuite de 30 minutes. À la fin, vous recevez un code promo de −${REMISE_DEMO_POURCENT} % à vie sur votre abonnement.`}
          principal="demo"
          lienDemo={`#${ANCRE_DEMO}`}
          coches={["Démo gratuite, sans engagement", `−${REMISE_DEMO_POURCENT} % à vie à la fin de la démo`, "14 jours d'essai, sans carte bancaire"]}
        />

        <RelatedLinks items={TOUTES_FONCTIONNALITES} />
      </main>
      <Footer />
    </div>
  );
};

export default ApplicationPms;
