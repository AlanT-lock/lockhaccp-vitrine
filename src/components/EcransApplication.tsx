// Les écrans de l'application (images fixes tirées des vidéos du simulateur), dans un cadre de
// téléphone. Utilisé par la page de l'application et par la page de fin du générateur de PMS.
import { VIDEOS_APP, VIDEO_HAUTEUR, VIDEO_LARGEUR } from "@/lib/videos-app";

const ECRANS = [
  {
    src: VIDEOS_APP.temperatures.cle,
    titre: "Relevé de température",
    texte: "Au-dessus de la limite, l'application demande la mesure corrective.",
    alt: "Écran de mesure corrective : chambre froide à 7,4 °C, produits transférés et technicien frigoriste appelé",
  },
  {
    src: VIDEOS_APP.reception.cle,
    titre: "Réception des marchandises",
    texte: "Le bon de livraison est lu : fournisseur et produits reconnus.",
    alt: "Écran de réception : bon de livraison lu, 5 produits, fournisseur Boucherie Martin proposé",
  },
  {
    src: VIDEOS_APP.etiquettes.cle,
    titre: "Production et étiquettes",
    texte: "DLC secondaire calculée, numéro de lot proposé, impression.",
    alt: "Écran de production : sauce béarnaise × 3, DLC secondaire au 18 novembre et numéro de lot proposé",
  },
  {
    src: VIDEOS_APP.historique.cle,
    titre: "Nettoyage du jour",
    texte: "Zone par zone, les surfaces cochées et signées.",
    alt: "Écran du nettoyage du jour : 15 surfaces sur 15 nettoyées, zones Cuisine et Plonge terminées",
  },
];

export function EcransApplication() {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-6">
      {ECRANS.map((e, i) => (
        <li key={e.titre} className={`text-center ${i % 2 === 1 ? "lg:translate-y-8" : ""}`}>
          <div className="mx-auto w-full max-w-[13rem] overflow-hidden rounded-[2rem] border-[6px] border-[#12161f] bg-white shadow-[0_30px_60px_-28px_hsl(211_100%_20%/0.55)]">
            <img src={e.src} alt={e.alt} width={VIDEO_LARGEUR} height={VIDEO_HAUTEUR} loading="lazy" decoding="async" className="w-full" />
          </div>
          <h3 className="mt-5 font-heading text-lg font-bold text-foreground">{e.titre}</h3>
          <p className="mx-auto mt-1 max-w-[15rem] text-sm text-muted-foreground">{e.texte}</p>
        </li>
      ))}
    </ul>
  );
}
