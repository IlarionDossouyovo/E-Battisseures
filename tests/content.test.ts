import { describe, expect, it } from "vitest";
import { TRADES, TRADE_TEMPLATE_LABELS, findTrade } from "@/lib/trades";
import { BLOG_POSTS, findPost } from "@/lib/blog";

const CATEGORY_SLUGS = new Set([
  "gros-oeuvre",
  "second-oeuvre",
  "plomberie-sanitaire",
  "electricite",
  "carrelage-revetements",
  "peinture",
  "menuiserie",
  "toiture",
  "outillage",
  "quincaillerie",
  "securite-chantier",
  "finitions-decoration",
]);

describe("Pages métiers et templates premium", () => {
  it("déclare onze métiers avec des slugs uniques", () => {
    expect(TRADES).toHaveLength(11);
    expect(new Set(TRADES.map((trade) => trade.slug)).size).toBe(TRADES.length);
  });

  it("donne à chaque métier trois templates, un recommandé et des prestations", () => {
    for (const trade of TRADES) {
      expect(trade.templates, trade.slug).toHaveLength(3);
      expect(trade.templates.filter((template) => template.highlight), trade.slug).toHaveLength(1);
      expect(trade.services.length, trade.slug).toBeGreaterThanOrEqual(3);
      expect(trade.faq.length, trade.slug).toBeGreaterThanOrEqual(2);
      expect(trade.process.length, trade.slug).toBeGreaterThanOrEqual(3);
      expect(TRADE_TEMPLATE_LABELS[trade.template], trade.slug).toBeTruthy();
      expect(CATEGORY_SLUGS.has(trade.category), trade.slug).toBe(true);
      expect(trade.seoTitle.length, trade.slug).toBeGreaterThan(20);
      expect(trade.seoDescription.length, trade.slug).toBeGreaterThan(60);
    }
  });

  it("retrouve un métier par son slug", () => {
    expect(findTrade("maconnerie")?.name).toContain("Maçonnerie");
    expect(findTrade("inexistant")).toBeUndefined();
  });
});

describe("Blog premium", () => {
  it("publie des articles uniques avec un contenu structuré", () => {
    expect(BLOG_POSTS.length).toBeGreaterThanOrEqual(7);
    expect(new Set(BLOG_POSTS.map((post) => post.slug)).size).toBe(BLOG_POSTS.length);
    for (const post of BLOG_POSTS) {
      expect(post.sections.length, post.slug).toBeGreaterThanOrEqual(3);
      expect(post.intro.length, post.slug).toBeGreaterThan(80);
      expect(post.readMinutes, post.slug).toBeGreaterThan(0);
      expect(post.tags.length, post.slug).toBeGreaterThan(0);
      expect(post.title.length, post.slug).toBeGreaterThan(20);
      for (const tradeSlug of post.relatedTrades) {
        expect(findTrade(tradeSlug), `${post.slug} → ${tradeSlug}`).toBeDefined();
      }
    }
  });

  it("retrouve un article par son slug", () => {
    expect(findPost("prix-ciment-benin-2026")?.category).toBe("Matériaux");
    expect(findPost("inexistant")).toBeUndefined();
  });
});
