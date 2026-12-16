import { afterEach, describe, expect, it, vi } from "vitest";
import { ErreurPms, genererPms } from "./api";

vi.mock("../provenance", () => ({ provenanceDeLaVisite: () => ({ canal: "direct" }) }));

type Reponse = { status: number; corps?: unknown };

/** Faux `fetch` : une file de réponses par étape (`commencer`, `continuer`, `terminer`). */
function fauxFetch(files: Record<string, Reponse[]>) {
  const appels: { etape: string; corps: Record<string, unknown> }[] = [];
  const f = vi.fn(async (url: string, init: RequestInit) => {
    const etape = new URL(url).searchParams.get("etape") ?? "unique";
    appels.push({ etape, corps: JSON.parse(String(init.body)) });
    const r = files[etape]?.shift();
    if (!r) throw new TypeError("Failed to fetch");
    return new Response(JSON.stringify(r.corps ?? {}), { status: r.status });
  });
  vi.stubGlobal("fetch", f);
  return appels;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const RESUME = { affiches: 3, ccp: 5, registres: 10 };

describe("genererPms (génération par étapes)", () => {
  it("enchaîne commencer, les lots et terminer, avec la progression", async () => {
    const appels = fauxFetch({
      commencer: [{ status: 200, corps: { id: "i", jeton: "j", total: 5, resume: RESUME } }],
      continuer: [{ status: 200, corps: { suivant: 3, total: 5 } }, { status: 200, corps: { suivant: 5, total: 5 } }],
      terminer: [{ status: 200, corps: { lien: "https://l", resume: RESUME } }],
    });
    const etapes: number[] = [];
    const r = await genererPms({ metier: "restauration_commerciale" } as never, "", (p) => etapes.push(p));
    expect(r).toEqual({ lien: "https://l", resume: RESUME });
    expect(appels.map((a) => a.etape)).toEqual(["commencer", "continuer", "continuer", "terminer"]);
    expect(appels[1].corps).toEqual({ id: "i", jeton: "j", depuis: 0 });
    expect(appels[2].corps).toEqual({ id: "i", jeton: "j", depuis: 3 });
    expect(appels[0].corps.provenance).toEqual({ canal: "direct" });
    expect(etapes[0]).toBe(0);
    expect(etapes.at(-1)).toBe(1);
  });

  it("retente un lot après un 546 (calcul dépassé) ou une coupure réseau", async () => {
    vi.useFakeTimers();
    const appels = fauxFetch({
      commencer: [{ status: 200, corps: { id: "i", jeton: "j", total: 2, resume: RESUME } }],
      continuer: [{ status: 546 }, { status: 200, corps: { suivant: 2, total: 2 } }],
      terminer: [{ status: 200, corps: { lien: "https://l", resume: RESUME } }],
    });
    const p = genererPms({} as never, "");
    await vi.runAllTimersAsync();
    await expect(p).resolves.toEqual({ lien: "https://l", resume: RESUME });
    expect(appels.filter((a) => a.etape === "continuer")).toHaveLength(2);
  });

  it("ne retente pas un refus (quota) et renvoie le message du serveur", async () => {
    const appels = fauxFetch({ commencer: [{ status: 429, corps: { message: "Trop de demandes" } }] });
    const e = await genererPms({} as never, "").catch((x) => x);
    expect(e).toBeInstanceOf(ErreurPms);
    expect(e.statut).toBe(429);
    expect(e.message).toBe("Trop de demandes");
    expect(appels).toHaveLength(1);
  });

  it("abandonne après 3 essais en échec et le signale", async () => {
    vi.useFakeTimers();
    fauxFetch({
      commencer: [{ status: 200, corps: { id: "i", jeton: "j", total: 1, resume: RESUME } }],
      continuer: [{ status: 546 }, { status: 546 }, { status: 546 }],
    });
    const p = genererPms({} as never, "").catch((x) => x);
    await vi.runAllTimersAsync();
    const e = await p;
    expect(e).toBeInstanceOf(ErreurPms);
    expect(e.statut).toBe(546);
  });

  it("robot : faux succès sans aucune suite", async () => {
    const appels = fauxFetch({ commencer: [{ status: 200, corps: { id: "", jeton: "", total: 0, resume: RESUME } }] });
    await expect(genererPms({} as never, "rempli")).resolves.toEqual({ lien: "", resume: RESUME });
    expect(appels).toHaveLength(1);
  });
});
