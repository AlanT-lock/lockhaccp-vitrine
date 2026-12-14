// Ancre du questionnaire sur les pages des générateurs, et défilement doux vers lui.
export const ANCRE_QUESTIONNAIRE = "questionnaire";

export function allerAuQuestionnaire(e?: { preventDefault: () => void }) {
  e?.preventDefault();
  document.getElementById(ANCRE_QUESTIONNAIRE)?.scrollIntoView({ behavior: "smooth", block: "start" });
}
