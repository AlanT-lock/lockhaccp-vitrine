import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { EncartBlog } from "@/lib/blog-encarts";
// Affichées en petit (9 rem) : les versions réduites suffisent.
import tableauCcp from "@/assets/pms/tableau-ccp-petit.webp";
import afficheViandes from "@/assets/generateurs/affiche-viandes-petit.webp";
import duerpCouverture from "@/assets/generateurs/duerp-couverture-petit.webp";
import couverturePms from "@/assets/pms/couverture-petit.webp";

interface Contenu {
  titre: string;
  texte: string;
  action: string;
  lien: string;
  image: { src: string; largeur: number; hauteur: number };
}

const CONTENUS: Record<EncartBlog, Contenu> = {
  pms: {
    titre: "Votre PMS prêt à imprimer, adapté à votre établissement",
    texte: "Tableau des CCP, plan de nettoyage, procédures et fiches de traçabilité. Gratuit, en moins de 3 minutes.",
    action: "Créer mon PMS gratuitement",
    lien: "/plan-de-maitrise-sanitaire",
    image: { src: tableauCcp, largeur: 600, hauteur: 424 },
  },
  affichages: {
    titre: "Vos affichages obligatoires, déjà remplis",
    texte: "Allergènes, origine des viandes, affiches salariés et kit d'ouverture : seulement ce qui concerne votre établissement. Gratuit, en 5 minutes.",
    action: "Créer mes affiches gratuitement",
    lien: "/affichages-obligatoires-restaurant",
    image: { src: afficheViandes, largeur: 400, hauteur: 565 },
  },
  duerp: {
    titre: "Votre document unique (DUERP), fait pour vos risques",
    texte: "Risques par espace de travail, cotation, plan d'actions et affiche d'accès. Gratuit, en 10 minutes.",
    action: "Créer mon DUERP gratuitement",
    lien: "/duerp-restaurant",
    image: { src: duerpCouverture, largeur: 600, hauteur: 424 },
  },
  outils: {
    titre: "Prêt pour le contrôle : vos documents obligatoires, gratuits",
    texte: "Plan de Maîtrise Sanitaire, affichages obligatoires et document unique (DUERP), adaptés à votre établissement et déjà remplis.",
    action: "Voir les outils gratuits",
    lien: "/outils-gratuits",
    image: { src: couverturePms, largeur: 400, hauteur: 566 },
  },
};

// Encart vers un outil gratuit, glissé au milieu ou à la fin d'un article.
const EncartOutil = ({ outil }: { outil: EncartBlog }) => {
  const c = CONTENUS[outil];
  return (
    <aside
      aria-label={c.titre}
      className="not-article my-10 grid grid-cols-1 gap-6 overflow-hidden rounded-3xl border border-secondary/25 bg-secondary-light/60 p-5 sm:grid-cols-[9rem_1fr] sm:items-center sm:p-7"
    >
      <img
        src={c.image.src}
        alt=""
        width={c.image.largeur}
        height={c.image.hauteur}
        loading="lazy"
        decoding="async"
        className="hidden w-36 rotate-[-3deg] bg-white shadow-[0_10px_24px_-12px_rgba(0,38,77,.45)] sm:block"
      />
      <div>
        <p className="font-heading text-lg font-bold leading-snug text-foreground">{c.titre}</p>
        <p className="mt-2 text-[0.95rem] leading-relaxed text-muted-foreground">{c.texte}</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button asChild variant="hero" size="lg" className="h-auto min-h-12 w-full whitespace-normal py-3 text-center sm:w-auto">
            <Link to={c.lien}>{c.action}</Link>
          </Button>
          {outil !== "outils" && (
            <Link
              to="/outils-gratuits"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
            >
              Tous nos outils gratuits
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
};

export default EncartOutil;
