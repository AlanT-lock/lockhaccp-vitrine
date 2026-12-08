// Formulaire de demande de démonstration, partagé par /demander-demo et /application-pms.
// À l'envoi : ligne dans `contact_requests`, puis fonction `send-contact-notification`
// (e-mails + prospect dans Closera, avec la provenance de la visite), puis conversion
// `conversion_demo` signalée à Tag Manager.
import { useState } from "react";
import { ArrowRight, CheckCircle, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { contactDemoSchema } from "@/lib/validation";
import { identify, trackEvent } from "@/lib/analytics";
import { signalerConversion } from "@/lib/conversions";
import { provenanceDeLaVisite } from "@/lib/provenance";
import { REMISE_DEMO_POURCENT } from "@/lib/launch";

interface PropsFormulaireDemo {
  /** Page qui affiche le formulaire (« /application-pms »…) : notée sur la fiche du prospect. */
  page: string;
  titre?: string;
  texte?: string;
  /** Niveau du titre de la carte : « h3 » quand la section qui l'accueille a déjà son h2. */
  niveauTitre?: "h2" | "h3";
}

const VIDE = { companyName: "", contactName: "", email: "", phone: "", companySize: "", message: "" };

export function FormulaireDemo({
  page,
  titre = "Planifiez votre démonstration",
  texte = "Remplissez le formulaire : nous vous recontactons sous 24 h pour fixer le créneau.",
  niveauTitre: Titre = "h2",
}: PropsFormulaireDemo) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState(VIDE);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const result = contactDemoSchema.safeParse(formData);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      toast({ title: "Erreur de validation", description: "Veuillez corriger les champs en erreur.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      // Client chargé à l'envoi seulement : la page s'affiche sans ses ~50 Ko.
      const { supabase } = await import("@/integrations/supabase/client");
      const { error } = await supabase.from("contact_requests").insert({
        company_name: result.data.companyName,
        contact_name: result.data.contactName,
        email: result.data.email,
        phone: result.data.phone || null,
        company_size: result.data.companySize || null,
        message: `[DEMANDE DE DÉMO] ${result.data.message || "Demande de démonstration gratuite"}`,
      });
      if (error) throw error;

      // E-mails et prospect Closera : un échec ici ne fait pas échouer la demande (elle est enregistrée).
      try {
        await supabase.functions.invoke("send-contact-notification", {
          body: {
            type: "demo",
            contactName: result.data.contactName,
            email: result.data.email,
            companyName: result.data.companyName,
            phone: result.data.phone,
            companySize: result.data.companySize,
            message: result.data.message,
            page,
            provenance: provenanceDeLaVisite(),
          },
        });
      } catch (emailError) {
        console.error("Failed to send email notification:", emailError);
      }

      identify(result.data.email);
      trackEvent("form_submit", { form: "demo", page, company_size: result.data.companySize ?? null });
      signalerConversion("conversion_demo", { page });

      setIsSubmitted(true);
      toast({ title: "Demande de démo envoyée !", description: "Nous vous recontactons sous 24 h pour fixer le créneau." });
    } catch {
      toast({ title: "Erreur", description: "Une erreur est survenue. Veuillez réessayer.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="rounded-[2rem] border border-white/80 bg-white/90 p-10 text-center shadow-[0_40px_80px_-45px_hsl(211_100%_20%/0.5)] sm:p-14">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle className="h-8 w-8 text-emerald-600" />
        </div>
        <Titre className="mb-4 font-heading text-2xl font-extrabold text-foreground">Demande de démo envoyée !</Titre>
        <p className="mb-6 text-muted-foreground">
          Merci pour votre intérêt pour LockHACCP. Nous vous recontactons sous 24 h pour fixer le créneau de votre
          démonstration. À la fin de la démo, vous recevez votre code promo de −{REMISE_DEMO_POURCENT} % à vie.
        </p>
        <Button variant="outline" onClick={() => { setFormData(VIDE); setIsSubmitted(false); }}>
          Envoyer une autre demande
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-[2rem] border border-white/80 bg-white/90 p-7 shadow-[0_40px_80px_-45px_hsl(211_100%_20%/0.5)] sm:p-10">
      <Titre className="font-heading text-2xl font-extrabold text-foreground sm:text-3xl">{titre}</Titre>
      <p className="mt-2 text-muted-foreground">{texte}</p>
      <p className="mb-8 mt-4 flex items-start gap-2 rounded-2xl bg-secondary-light px-4 py-3 text-sm font-semibold text-secondary-texte">
        <Gift className="mt-0.5 h-4 w-4 shrink-0" />
        À la fin de la démo, vous recevez un code promo de −{REMISE_DEMO_POURCENT} % à vie sur votre abonnement.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="companyName">Nom de l'entreprise *</Label>
            <Input className="h-12 rounded-xl" id="companyName" name="companyName" placeholder="Restaurant Le Gourmet" autoComplete="organization" value={formData.companyName} onChange={handleInputChange} maxLength={100} required />
            {errors.companyName && <p className="text-sm text-destructive">{errors.companyName}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="contactName">Votre nom *</Label>
            <Input className="h-12 rounded-xl" id="contactName" name="contactName" placeholder="Jean Dupont" autoComplete="name" value={formData.contactName} onChange={handleInputChange} maxLength={100} required />
            {errors.contactName && <p className="text-sm text-destructive">{errors.contactName}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="email">Email professionnel *</Label>
            <Input className="h-12 rounded-xl" id="email" name="email" type="email" placeholder="contact@restaurant.fr" autoComplete="email" value={formData.email} onChange={handleInputChange} maxLength={255} required />
            {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Téléphone *</Label>
            <Input className="h-12 rounded-xl" id="phone" name="phone" type="tel" placeholder="06 12 34 56 78" autoComplete="tel" value={formData.phone} onChange={handleInputChange} required />
            {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="companySize">Taille de votre établissement</Label>
          <Select onValueChange={(value) => setFormData((prev) => ({ ...prev, companySize: value }))} value={formData.companySize}>
            <SelectTrigger id="companySize" className="h-12 rounded-xl">
              <SelectValue placeholder="Sélectionnez une option" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1-10">1-10 employés</SelectItem>
              <SelectItem value="11-25">11-25 employés</SelectItem>
              <SelectItem value="26-50">26-50 employés</SelectItem>
              <SelectItem value="50+">Plus de 50 employés</SelectItem>
              <SelectItem value="multi">Multi-établissements</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="message">Message (optionnel)</Label>
          <Textarea id="message" name="message" placeholder="Décrivez vos besoins spécifiques..." rows={3} className="rounded-xl" value={formData.message} onChange={handleInputChange} maxLength={2000} />
          {errors.message && <p className="text-sm text-destructive">{errors.message}</p>}
        </div>

        <Button type="submit" variant="hero" size="xl" className="group w-full" disabled={isSubmitting}>
          {isSubmitting ? "Envoi en cours..." : "Demander ma démo gratuite"}
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </Button>
        <p className="text-center text-sm text-muted-foreground">Gratuit et sans engagement · 30 minutes en visio</p>
      </form>
    </div>
  );
}
