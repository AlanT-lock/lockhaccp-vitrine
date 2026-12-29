import { PageConditions } from "@/components/PageConditions";
import { CONDITIONS_LOCATION } from "@/lib/conditions-materiel";

const ConditionsLocation = () => (
  <PageConditions
    titre="Conditions de location du matériel"
    seoTitre="Conditions de location du matériel"
    description="Conditions de location du matériel LockHACCP : sans engagement, étiquettes comprises, remplacement en cas de panne, retour prépayé en fin de location."
    path="/conditions-location"
    intro="Ces conditions s'appliquent à la location d'étiqueteuses, de tablettes et de capteurs. Elles font partie du contrat signé en ligne, envoyé en PDF à chaque client."
    articles={CONDITIONS_LOCATION}
  />
);

export default ConditionsLocation;
