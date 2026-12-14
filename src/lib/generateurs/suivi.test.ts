import { beforeEach, describe, expect, it } from "vitest";
import { CLE_GENERES, lireGeneres, marquerGenere } from "./suivi";

class StockageMemoire {
  private d = new Map<string, string>();
  getItem(k: string) { return this.d.get(k) ?? null; }
  setItem(k: string, v: string) { this.d.set(k, v); }
  removeItem(k: string) { this.d.delete(k); }
  clear() { this.d.clear(); }
}

beforeEach(() => {
  (globalThis as { localStorage?: unknown }).localStorage = new StockageMemoire();
});

describe("suivi des générateurs utilisés", () => {
  it("vide au départ", () => {
    expect(lireGeneres()).toEqual({});
  });
  it("garde chaque générateur réussi, avec sa date", () => {
    marquerGenere("pms", new Date("2026-12-14T10:00:00Z"));
    marquerGenere("duerp", new Date("2026-12-15T10:00:00Z"));
    expect(lireGeneres()).toEqual({ pms: "2026-12-14T10:00:00.000Z", duerp: "2026-12-15T10:00:00.000Z" });
  });
  it("ignore les valeurs inconnues ou abîmées", () => {
    localStorage.setItem(CLE_GENERES, JSON.stringify({ pms: "2026-12-14", autre: "x", duerp: 3 }));
    expect(lireGeneres()).toEqual({ pms: "2026-12-14" });
    localStorage.setItem(CLE_GENERES, "pas du json");
    expect(lireGeneres()).toEqual({});
  });
});
