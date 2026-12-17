import { Button } from "@/components/ui/button";
import { Menu, X, ChevronDown, LogIn, Download } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import logoColor from "@/assets/logo-color.webp";
import { APP_URL } from "@/lib/links";
import { lienTelechargement } from "@/lib/app-store";
import LaunchBanner from "@/components/LaunchBanner";
import { useApresMontage } from "@/hooks/useApresMontage";
import { PAGES_GENERATEURS } from "@/lib/generateurs/pages";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSolutionOpen, setIsSolutionOpen] = useState(false);
  const [isOutilsOpen, setIsOutilsOpen] = useState(false);
  const location = useLocation();
  const apresMontage = useApresMontage();
  // Sur téléphone : lien direct vers l'App Store ou Google Play (calculé après
  // hydratation ; avant, /app redirige déjà côté serveur selon l'appareil).
  const lienApp = apresMontage
    ? lienTelechargement(navigator.userAgent, navigator.maxTouchPoints ?? 0)
    : "/app";

  const featureLinks = [
    { label: "Températures", href: "/fonctionnalites/temperatures" },
    { label: "Réception marchandise", href: "/fonctionnalites/receptions" },
    { label: "Traçabilité", href: "/fonctionnalites/tracabilite" },
    { label: "Plan de nettoyage", href: "/fonctionnalites/nettoyage" },
    { label: "Contrôle des huiles", href: "/fonctionnalites/huiles" },
    { label: "Étiquettes", href: "/fonctionnalites/etiquettes" },
    { label: "Checklist personnalisée", href: "/fonctionnalites/checklist" },
    { label: "Capteurs connectés", href: "/capteurs-connectes" },
  ];

  // Menu « Outils gratuits » : la page qui les réunit, puis chaque générateur.
  const outilsLinks = [
    { label: "Tous les outils gratuits", href: "/outils-gratuits" },
    ...PAGES_GENERATEURS.map((p) => ({ label: p.titre, href: p.chemin })),
  ];
  const isOutilsPath = () => outilsLinks.some((l) => l.href === location.pathname);

  const navLinks = [
    { label: "Ressources", href: "/blog" },
    { label: "Matériel", href: "/materiel" },
    { label: "Tarifs", href: "/tarifs" },
    { label: "Contact", href: "/contact" },
  ];

  const isCurrentPath = (path: string) => location.pathname === path;
  const isFeaturePath = () =>
    location.pathname.startsWith("/fonctionnalites") || location.pathname === "/capteurs-connectes";

  return (
    <>
    <div className="fixed top-0 left-0 right-0 z-50">
    <LaunchBanner />
    <nav className="bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <img src={logoColor} alt="" width={35} height={40} className="h-10 w-auto" />
            <span className="font-heading font-bold text-xl text-foreground">
              Lock<span className="text-primary">HACCP</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-4 xl:gap-8 whitespace-nowrap">
            {/* Solution HACCP with dropdown */}
            <div 
              className="group relative"
              onMouseEnter={() => setIsSolutionOpen(true)}
              onMouseLeave={() => setIsSolutionOpen(false)}
            >
              <Link
                to="/"
                className={`transition-colors font-medium flex items-center gap-1 ${
                  isCurrentPath("/") || isFeaturePath()
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Solution HACCP
                <ChevronDown className={`h-4 w-4 transition-transform ${isSolutionOpen ? "rotate-180" : ""}`} />
              </Link>
              
              {/* Menu déroulant : toujours présent dans le HTML (les robots suivent les liens vers
                  les fonctionnalités), affiché au survol ou au focus clavier. */}
              <div className={`absolute top-full left-0 pt-2 w-64 group-focus-within:block ${isSolutionOpen ? "block" : "hidden"}`}>
                  <div className="bg-background border border-border rounded-lg shadow-lg py-2 animate-fade-in">
                    {featureLinks.map((feature) => (
                      <Link
                        key={feature.label}
                        to={feature.href}
                        className={`block px-4 py-2 text-sm transition-colors ${
                          isCurrentPath(feature.href)
                            ? "text-primary bg-primary/5"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        }`}
                      >
                        {feature.label}
                      </Link>
                    ))}
                  </div>
                </div>
            </div>

            {/* Outils gratuits with dropdown */}
            <div
              className="group relative"
              onMouseEnter={() => setIsOutilsOpen(true)}
              onMouseLeave={() => setIsOutilsOpen(false)}
            >
              <Link
                to="/outils-gratuits"
                className={`transition-colors font-medium flex items-center gap-1 ${
                  isOutilsPath() ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Outils gratuits
                <ChevronDown className={`h-4 w-4 transition-transform ${isOutilsOpen ? "rotate-180" : ""}`} />
              </Link>
              <div className={`absolute top-full left-0 pt-2 w-72 group-focus-within:block ${isOutilsOpen ? "block" : "hidden"}`}>
                <div className="bg-background border border-border rounded-lg shadow-lg py-2 animate-fade-in">
                  {outilsLinks.map((l) => (
                    <Link
                      key={l.href}
                      to={l.href}
                      className={`block px-4 py-2 text-sm transition-colors ${
                        isCurrentPath(l.href) ? "text-primary bg-primary/5" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                    >
                      {l.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className={`transition-colors font-medium ${
                  isCurrentPath(link.href)
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <a
              href={APP_URL}
              data-suivi="connexion"
              aria-label="Connexion"
              title="Connexion"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {/* Libellé seulement sur grand écran : entre 1024 et 1280 px, le menu manque de place. */}
              <span className="hidden xl:inline">Connexion</span>
            </a>
            <Button variant="hero" size="sm" asChild>
              <Link to="/demander-demo">
                Demander une démo
              </Link>
            </Button>
          </div>

          {/* Mobile : télécharger l'application + menu */}
          <div className="lg:hidden flex items-center gap-1">
          <Button variant="hero" size="sm" className="gap-1.5 px-3" asChild>
            <a href={lienApp} rel="nofollow">
              <Download className="h-4 w-4" />
              <span className="hidden min-[400px]:inline">Télécharger l'app</span>
              <span className="min-[400px]:hidden">L'app</span>
            </a>
          </Button>
          <button
            type="button"
            className="p-2 text-foreground"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div id="mobile-menu" className="lg:hidden py-4 border-t border-border animate-fade-in">
            <div className="flex flex-col gap-2">
              {/* Solution HACCP with expandable features */}
              <div>
                <button
                  type="button"
                  onClick={() => setIsSolutionOpen(!isSolutionOpen)}
                  aria-expanded={isSolutionOpen}
                  aria-controls="mobile-solution-submenu"
                  className={`w-full flex items-center justify-between py-2 transition-colors font-medium ${
                    isCurrentPath("/") || isFeaturePath()
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Solution HACCP
                  <ChevronDown className={`h-4 w-4 transition-transform ${isSolutionOpen ? "rotate-180" : ""}`} />
                </button>
                {isSolutionOpen && (
                  <div id="mobile-solution-submenu" className="pl-4 flex flex-col gap-1 mt-1">
                    <Link
                      to="/"
                      className="py-1.5 text-sm text-muted-foreground hover:text-foreground"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Vue d'ensemble
                    </Link>
                    {featureLinks.map((feature) => (
                      <Link
                        key={feature.label}
                        to={feature.href}
                        className={`py-1.5 text-sm ${
                          isCurrentPath(feature.href)
                            ? "text-primary"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        {feature.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setIsOutilsOpen(!isOutilsOpen)}
                  aria-expanded={isOutilsOpen}
                  aria-controls="mobile-outils-submenu"
                  className={`w-full flex items-center justify-between py-2 transition-colors font-medium ${
                    isOutilsPath() ? "text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Outils gratuits
                  <ChevronDown className={`h-4 w-4 transition-transform ${isOutilsOpen ? "rotate-180" : ""}`} />
                </button>
                {isOutilsOpen && (
                  <div id="mobile-outils-submenu" className="pl-4 flex flex-col gap-1 mt-1">
                    {outilsLinks.map((l) => (
                      <Link
                        key={l.href}
                        to={l.href}
                        className={`py-1.5 text-sm ${isCurrentPath(l.href) ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
                        onClick={() => setIsMenuOpen(false)}
                      >
                        {l.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className={`transition-colors font-medium py-2 ${
                    isCurrentPath(link.href)
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex flex-col gap-2 pt-4 border-t border-border">
                <a
                  href={APP_URL}
                  data-suivi="connexion"
                  className="flex items-center gap-2 py-2 text-muted-foreground hover:text-foreground font-medium"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <LogIn className="h-4 w-4" />
                  Connexion
                </a>
                <Button variant="hero" className="w-full" asChild>
                  <Link to="/demander-demo" onClick={() => setIsMenuOpen(false)}>
                    Demander une démo
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
    </div>
    <span id="main-content" tabIndex={-1} className="sr-only">
      Contenu principal
    </span>
    </>
  );
};

export default Navbar;
