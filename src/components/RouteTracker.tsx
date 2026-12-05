import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { trackPageView } from "@/lib/analytics";

const RouteTracker = () => {
  const { pathname } = useLocation();

  // L'adresse seule : les paramètres d'annonce (?gclid, ?utm_…) sont relevés à l'arrivée.
  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  return null;
};

export default RouteTracker;
