import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Seo } from "@/components/Seo";
import { Scale } from "lucide-react";

const TermsOfUse = () => {
  return (
    <div className="min-h-screen">
      <Seo title="Conditions générales d'utilisation" description="Conditions générales d'utilisation de LockHACCP : accès au service, abonnement sans engagement, résiliation, responsabilités et données personnelles." path="/cgu" />
      <Navbar />
      
      <main className="pb-24 pt-28 sm:pt-32 lg:pb-32 lg:pt-36">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/70 px-4 py-1.5 text-sm font-semibold text-primary shadow-sm">
            <Scale className="h-4 w-4" />
            Informations légales
          </p>
          <h1 className="font-heading text-[clamp(2.1rem,4.4vw,3.4rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-foreground mb-4">
            Conditions Générales d'Utilisation (CGU)
          </h1>
          <p className="text-muted-foreground mb-8">Date de mise à jour : 29/12/2026</p>

          <p className="text-muted-foreground mb-12">
            Les présentes Conditions Générales d'Utilisation (ci-après « CGU ») encadrent l'accès et l'utilisation de l'application mobile/web LockHACCP, éditée par :
          </p>

          <ul className="text-muted-foreground list-none space-y-1 mb-12">
            <li><strong className="text-foreground">Dénomination sociale :</strong> LockHACCP</li>
            <li><strong className="text-foreground">Forme juridique :</strong> SARL à associé unique (EURL) au capital de 1 000 €</li>
            <li><strong className="text-foreground">Siège social :</strong> 20 Ancien Chemin des Vallergues, 06400 Cannes</li>
            <li><strong className="text-foreground">Immatriculation :</strong> 134 655 620 RCS Cannes (SIRET 134 655 620 00018)</li>
            <li><strong className="text-foreground">TVA intracommunautaire :</strong> FR90 134655620</li>
            <li><strong className="text-foreground">Email de contact :</strong> contact@lockhaccp.fr</li>
            <li><strong className="text-foreground">Site web :</strong> https://lockhaccp.fr</li>
          </ul>

          <div className="prose prose-lg max-w-none space-y-8 rounded-[2rem] border border-white/80 bg-white/90 p-6 shadow-[0_40px_80px_-50px_hsl(211_100%_20%/0.45)] sm:p-10 lg:p-12">
            <section>
              <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground mb-4">1. Objet</h2>
              <p className="text-muted-foreground">
                LockHACCP est une application SaaS destinée aux professionnels de la restauration pour les aider à gérer leur plan de maîtrise sanitaire (PMS) et leurs obligations HACCP.
              </p>
              <p className="text-muted-foreground mt-4">
                L'accès et l'utilisation de l'application impliquent l'acceptation pleine et entière des présentes CGU.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground mb-4">2. Accès à l'application</h2>
              <p className="text-muted-foreground">
                L'accès à l'application est réservé aux utilisateurs ayant créé un compte, à titre gratuit ou payant.
              </p>
              <p className="text-muted-foreground mt-4">
                L'utilisateur doit fournir des informations exactes et s'engage à les maintenir à jour.
              </p>
              <p className="text-muted-foreground mt-4">
                LockHACCP se réserve le droit de refuser ou suspendre l'accès à un utilisateur en cas de non-respect des présentes CGU.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground mb-4">3. Abonnement, essai gratuit et résiliation</h2>
              <p className="text-muted-foreground mb-4">
                L'accès complet à l'application prend la forme d'un abonnement par établissement. Les tarifs en vigueur sont indiqués sur la page <a href="/tarifs" className="text-primary underline underline-offset-2 hover:no-underline">Tarifs</a>. Ils sont exprimés hors taxes (HT) : la TVA au taux en vigueur s'y ajoute et figure sur chaque facture. Le paiement est géré par le prestataire de paiement Stripe ; LockHACCP n'a pas accès aux données de carte bancaire.
              </p>
              <p className="text-muted-foreground mb-4">
                Un essai gratuit de 14 jours est proposé, sans carte bancaire.
              </p>
              <p className="text-muted-foreground">
                L'abonnement est sans engagement. L'utilisateur peut le résilier à tout moment depuis l'application, sans préavis.
              </p>
              <p className="text-muted-foreground mt-4">
                Le matériel fait l'objet de conditions séparées : les <a href="/cgv" className="text-primary underline underline-offset-2 hover:no-underline">conditions générales de vente</a> et les <a href="/conditions-location" className="text-primary underline underline-offset-2 hover:no-underline">conditions de location</a>. La fin de l'abonnement à l'application entraîne la fin des locations de matériel.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground mb-4">4. Fonctionnalités proposées</h2>
              <p className="text-muted-foreground">L'application LockHACCP permet notamment :</p>
              <ul className="text-muted-foreground list-disc list-inside mt-2 space-y-1">
                <li>Le suivi des relevés de températures</li>
                <li>La traçabilité des produits</li>
                <li>La gestion des réceptions de marchandises</li>
                <li>La planification des nettoyages et contrôles</li>
                <li>Le contrôle des huiles de friture</li>
                <li>Le contrôle des températures produit (ex: refroidissement)</li>
                <li>L'historique des actions réalisées</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                Ces fonctionnalités sont susceptibles d'évoluer à tout moment sans préavis.
              </p>
              <p className="text-muted-foreground mt-4">
                Le matériel fait l'objet de conditions séparées : les <a href="/cgv" className="text-primary underline underline-offset-2 hover:no-underline">conditions générales de vente</a> et les <a href="/conditions-location" className="text-primary underline underline-offset-2 hover:no-underline">conditions de location</a>. La fin de l'abonnement à l'application entraîne la fin des locations de matériel.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground mb-4">5. Obligations de l'utilisateur</h2>
              <p className="text-muted-foreground">L'utilisateur s'engage à :</p>
              <ul className="text-muted-foreground list-disc list-inside mt-2 space-y-1">
                <li>Ne pas utiliser l'application à des fins illégales</li>
                <li>Ne pas perturber le bon fonctionnement du service</li>
                <li>Ne pas porter atteinte aux droits de tiers</li>
                <li>Respecter les lois et réglementations applicables</li>
              </ul>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground mb-4">6. Propriété intellectuelle</h2>
              <p className="text-muted-foreground">
                Tous les éléments de l'application et du site lockhaccp.fr (marques, textes, logos, visuels, structure…) sont la propriété exclusive de LockHACCP. Toute reproduction ou exploitation sans autorisation est interdite.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground mb-4">7. Responsabilité</h2>
              <p className="text-muted-foreground">
                LockHACCP met tout en œuvre pour assurer un service de qualité, mais ne peut être tenu responsable :
              </p>
              <ul className="text-muted-foreground list-disc list-inside mt-2 space-y-1">
                <li>En cas d'erreur, bug ou indisponibilité temporaire</li>
                <li>En cas de perte de données liée à l'usage incorrect de l'application</li>
                <li>En cas d'utilisation frauduleuse ou abusive par un tiers</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                L'utilisateur reste seul responsable des données qu'il saisit et de leur véracité.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground mb-4">8. Force majeure</h2>
              <p className="text-muted-foreground">
                LockHACCP ne pourra être tenu responsable d'un retard ou d'un manquement à ses obligations résultant d'un cas de force majeure, au sens de l'article 1218 du Code civil.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground mb-4">9. Données personnelles et cookies</h2>
              <p className="text-muted-foreground">
                L'utilisation de l'application implique la collecte de données à caractère personnel. Celles-ci sont traitées conformément à la <a href="/politique-confidentialite" className="text-primary underline underline-offset-2 hover:no-underline">Politique de confidentialité</a>.
              </p>
              <p className="text-muted-foreground mt-4">
                Les durées de conservation des données, les droits de l'utilisateur et l'usage des cookies et traceurs sur le site sont détaillés dans la même <a href="/politique-confidentialite" className="text-primary underline underline-offset-2 hover:no-underline">Politique de confidentialité</a>.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground mb-4">10. Suspension ou suppression de compte</h2>
              <p className="text-muted-foreground">LockHACCP se réserve le droit de suspendre ou supprimer un compte utilisateur :</p>
              <ul className="text-muted-foreground list-disc list-inside mt-2 space-y-1">
                <li>En cas de non-respect des CGU</li>
                <li>En cas d'inactivité prolongée</li>
                <li>Sur demande de l'utilisateur</li>
              </ul>
              <p className="text-muted-foreground mt-4">
                La suppression d'un compte entraîne l'effacement progressif des données associées, sauf obligation légale contraire.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground mb-4">11. Modification des CGU</h2>
              <p className="text-muted-foreground">
                LockHACCP se réserve le droit de modifier les présentes CGU à tout moment. Les utilisateurs seront informés via l'application ou par email.
              </p>
              <p className="text-muted-foreground mt-4">
                L'utilisation du service après modification vaut acceptation des nouvelles CGU.
              </p>
            </section>

            <section>
              <h2 className="font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground mb-4">12. Réclamations, loi applicable et juridiction</h2>
              <p className="text-muted-foreground">
                Toute réclamation peut être adressée à <a href="mailto:contact@lockhaccp.fr" className="text-primary underline underline-offset-2 hover:no-underline">contact@lockhaccp.fr</a> ou au 06 46 64 00 23. LockHACCP s'efforce d'y répondre sous 24 heures.
              </p>
              <p className="text-muted-foreground mt-4">
                Les présentes CGU sont soumises au droit français. En cas de litige, les parties tenteront une résolution amiable avant toute action judiciaire. À défaut, le tribunal compétent sera celui du siège social de LockHACCP.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TermsOfUse;
