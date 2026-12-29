import { PageConditions } from "@/components/PageConditions";
import { CGV } from "@/lib/conditions-materiel";

const ConditionsVente = () => (
  <PageConditions
    titre="Conditions générales de vente du matériel"
    seoTitre="Conditions générales de vente du matériel"
    description="Conditions de vente du matériel LockHACCP : commande, prix HT, paiement, livraison sous 7 jours, garantie de 1 an ou 2 ans selon l'appareil."
    path="/cgv"
    intro="Ces conditions s'appliquent à l'achat d'étiqueteuses, de tablettes, de capteurs et de rouleaux d'étiquettes. Elles sont jointes en PDF à chaque confirmation de commande."
    articles={CGV}
  />
);

export default ConditionsVente;
