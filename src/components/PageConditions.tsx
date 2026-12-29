// Page publique d'un texte contractuel du matériel. Les textes viennent de
// src/lib/conditions-materiel.ts, copie exacte du module du serveur qui produit
// les PDF signés : les deux doivent toujours être identiques.
import { Scale } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { Seo } from "@/components/Seo";
import { SOCIETE, VERSION_CONDITIONS, type Article } from "@/lib/conditions-materiel";

export function PageConditions({ titre, seoTitre, description, path, intro, articles }: {
  titre: string;
  seoTitre: string;
  description: string;
  path: string;
  intro: string;
  articles: Article[];
}) {
  return (
    <div className="min-h-screen">
      <Seo title={seoTitre} description={description} path={path} />
      <Navbar />
      <main className="pb-24 pt-28 sm:pt-32 lg:pb-32 lg:pt-36">
        <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/70 px-4 py-1.5 text-sm font-semibold text-primary shadow-sm">
            <Scale className="h-4 w-4" />
            Informations légales
          </p>
          <h1 className="mb-4 font-heading text-[clamp(2.1rem,4.4vw,3.4rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-foreground">{titre}</h1>
          <p className="mb-8 text-muted-foreground">En vigueur depuis le {VERSION_CONDITIONS.split("-").reverse().join("/")}</p>
          <p className="mb-6 text-muted-foreground">{intro}</p>
          <p className="mb-12 text-muted-foreground">
            <strong className="text-foreground">{SOCIETE.nom}</strong>, {SOCIETE.forme}, {SOCIETE.adresse}. {SOCIETE.rcs}, SIRET {SOCIETE.siret}, TVA {SOCIETE.tva}.
            Contact : <a href={`mailto:${SOCIETE.email}`} className="text-primary underline underline-offset-2 hover:no-underline">{SOCIETE.email}</a>
          </p>
          <div className="space-y-8 rounded-[2rem] border border-white/80 bg-white/90 p-6 shadow-[0_40px_80px_-50px_hsl(211_100%_20%/0.45)] sm:p-10 lg:p-12">
            {articles.map((a, i) => (
              <section key={a.titre}>
                <h2 className="mb-4 font-heading text-2xl font-extrabold tracking-[-0.02em] text-foreground">{i + 1}. {a.titre}</h2>
                {a.paragraphes.map((p) => (
                  <p key={p} className="mt-4 leading-relaxed text-muted-foreground">{p}</p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
