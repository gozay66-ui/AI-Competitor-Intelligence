import fs from "node:fs";
import path from "node:path";

export type ResearchInput = {
  instagramUrl: string;
  googleMapsUrl: string;
  periodDays: 30 | 90 | 180;
};

type InstagramPost = {
  caption: string;
  likes: number | null;
  comments: number | null;
};

type ResearchResult = {
  createdAt: string;
  periodDays: number;
  instagram: { url: string; title: string; followers: string | null; totalPosts: string | null; posts: InstagramPost[]; warnings: string[] };
  googleMaps: { url: string; title: string; rating: string | null; reviewCount: string | null; reviews: string[]; warnings: string[] };
  analysis: { mode: "ollama" | "heuristic"; summary: string; opportunities: string[]; contentThemes: string[]; dataQuality: string };
};

const blockedWords = new Set(["yang", "dan", "untuk", "dengan", "dari", "this", "that", "have", "the", "atau", "pada", "kami", "kamu", "meta", "tentang", "indonesia", "bahasa", "foto", "google", "maps", "instagram", "video", "more", "lihat", "oleh", "dalam", "dapat", "pada", "dari", "akun", "posts", "following", "followers"]);

function requirePublicUrl(value: string, allowedHosts: string[]) {
  const url = new URL(value);
  if (url.protocol !== "https:" || !allowedHosts.some(host => url.hostname === host || url.hostname.endsWith(`.${host}`))) {
    throw new Error(`URL harus merupakan halaman HTTPS publik dari ${allowedHosts.join(" atau ")}.`);
  }
  return url.toString();
}

function cleanText(text: string) {
  return text.replace(/\s+/g, " ").replace(/https?:\/\/\S+/g, "").trim();
}

function numberNear(text: string, label: string) {
  const match = text.match(new RegExp(`([0-9.,]+[KMk]?)\\s*${label}`, "i"));
  return match?.[1] ?? null;
}

function fromMeta(page: import("playwright").Page, name: string) {
  return page.locator(`meta[property="${name}"], meta[name="${name}"]`).first().getAttribute("content").catch(() => null);
}

function numberFromDescription(text: string, labels: string[]) {
  const label = labels.map(value => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  return text.match(new RegExp(`([0-9.,]+[KMk]?)\\s*(?:${label})`, "i"))?.[1] ?? null;
}

function topThemes(text: string) {
  const words = cleanText(text).toLowerCase().match(/[a-zà-ÿ]{4,}/g) ?? [];
  const counts = new Map<string, number>();
  for (const word of words) if (!blockedWords.has(word)) counts.set(word, (counts.get(word) ?? 0) + 1);
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([word]) => word);
}

async function localAnalysis(context: string, themes: string[], postCount: number, reviewCount: number, followers: string | null): Promise<ResearchResult["analysis"]> {
  const quality = `Data yang berhasil dibaca: ${postCount} tautan post Instagram dan ${reviewCount} ulasan Google Maps${followers ? `; follower publik: ${followers}` : ""}.`;
  const fallback = {
    mode: "heuristic" as const,
    summary: postCount || reviewCount
      ? `${quality} ${themes.length ? `Tema yang muncul dari caption/ulasan: ${themes.join(", ")}.` : "Belum ada cukup teks publik untuk mengidentifikasi tema konten."}`
      : "Belum ada post atau ulasan publik yang dapat dibaca. Instagram/Google Maps kemungkinan membatasi browser otomatis atau konten hanya tersedia setelah login.",
    opportunities: [
      "Bandingkan tema konten dengan strategi merek Anda sendiri.",
      "Periksa keluhan berulang pada ulasan untuk menemukan peluang perbaikan.",
      "Prioritaskan format dan tema yang paling sering muncul dalam periode yang dipilih.",
    ],
    contentThemes: themes,
    dataQuality: quality,
  };

  if (!process.env.OLLAMA_MODEL) return fallback;
  try {
    const response = await fetch("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL,
        stream: false,
        prompt: `Berikan ringkasan kompetitor dalam Bahasa Indonesia dari data publik berikut. Jangan mengarang angka. Berikan tiga peluang singkat.\n\n${context.slice(0, 12000)}`,
      }),
      signal: AbortSignal.timeout(45_000),
    });
    const data = await response.json() as { response?: string };
    if (data.response) return { ...fallback, mode: "ollama", summary: data.response };
  } catch {
    // Ollama bersifat opsional; mode heuristik tetap menjaga aplikasi bebas biaya.
  }
  return fallback;
}

export async function runResearch(input: ResearchInput): Promise<ResearchResult> {
  const instagramUrl = requirePublicUrl(input.instagramUrl, ["instagram.com"]);
  const googleMapsUrl = requirePublicUrl(input.googleMapsUrl, ["google.com", "maps.google.com", "goo.gl"]);
  // Keep the browser download inside this project when it was installed by the setup command.
  const bundledBrowsers = path.resolve(import.meta.dirname, "..", ".playwright-browsers");
  if (!process.env.PLAYWRIGHT_BROWSERS_PATH && fs.existsSync(bundledBrowsers)) {
    process.env.PLAYWRIGHT_BROWSERS_PATH = bundledBrowsers;
  }
  // Playwright resolves its browser folder while the module loads, so this must
  // happen after PLAYWRIGHT_BROWSERS_PATH is set.
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ locale: "id-ID", viewport: { width: 1280, height: 900 } });

  try {
    const instagramPage = await context.newPage();
    const instagramWarnings: string[] = [];
    await instagramPage.goto(instagramUrl, { waitUntil: "domcontentloaded", timeout: 45_000 });
    await instagramPage.waitForTimeout(1_500);
    const instagramText = cleanText(await instagramPage.locator("body").innerText().catch(() => ""));
    const instagramDescription = cleanText((await fromMeta(instagramPage, "og:description")) ?? "");
    const instagramTitle = cleanText(((await fromMeta(instagramPage, "og:title")) ?? await instagramPage.title()).replace(/\s*•\s*Instagram.*$/i, ""));
    if (!instagramText) instagramWarnings.push("Instagram tidak mengembalikan teks publik. Akun mungkin privat atau meminta login.");
    const postUrls = await instagramPage.locator('a[href*="/p/"], a[href*="/reel/"], a[href*="/tv/"]').evaluateAll(links => Array.from(new Set(links.slice(0, 12).map(link => (link as HTMLAnchorElement).href)))).catch(() => []);
    const posts = postUrls.map(url => ({ caption: url, likes: null, comments: null }));
    if (!posts.length) instagramWarnings.push("Tautan post tidak terlihat pada halaman publik. Instagram sering menyembunyikan post dari browser yang belum login.");

    const mapsPage = await context.newPage();
    const mapsWarnings: string[] = [];
    await mapsPage.goto(googleMapsUrl, { waitUntil: "domcontentloaded", timeout: 45_000 });
    await mapsPage.waitForTimeout(2_500);
    const mapsText = cleanText(await mapsPage.locator("body").innerText().catch(() => ""));
    const mapsTitle = cleanText(((await fromMeta(mapsPage, "og:title")) ?? await mapsPage.title()).replace(/\s*-\s*Google Maps$/i, ""));
    if (!mapsText) mapsWarnings.push("Google Maps tidak mengembalikan teks publik.");
    const reviewsTab = mapsPage.getByRole("button", { name: /reviews|ulasan/i }).first();
    if (await reviewsTab.count()) await reviewsTab.click().catch(() => undefined);
    await mapsPage.waitForTimeout(1_500);
    for (let i = 0; i < 3; i++) await mapsPage.mouse.wheel(0, 900);
    const reviews = (await mapsPage.locator('[data-review-id]').evaluateAll(nodes => nodes.slice(0, 12).map(node => (node as HTMLElement).innerText)).catch(() => []))
      .map(cleanText).filter(Boolean);
    if (!reviews.length) mapsWarnings.push("Ulasan publik tidak dapat dibaca pada sesi ini. Google Maps dapat meminta interaksi tambahan atau membatasi otomatisasi.");

    const usableText = `${posts.map(post => post.caption).join(" ")} ${reviews.join(" ")}`;
    const themes = topThemes(usableText);
    const analysis = await localAnalysis(`${instagramDescription}\n${usableText}`, themes, posts.length, reviews.length, numberFromDescription(instagramDescription, ["followers", "pengikut"]));
    return {
      createdAt: new Date().toISOString(), periodDays: input.periodDays,
      instagram: { url: instagramUrl, title: instagramTitle, followers: numberFromDescription(instagramDescription, ["followers", "pengikut"]), totalPosts: numberFromDescription(instagramDescription, ["posts", "postingan"]), posts, warnings: instagramWarnings },
      googleMaps: { url: googleMapsUrl, title: mapsTitle, rating: mapsText.match(/([0-5][.,][0-9])/)?.[1] ?? null, reviewCount: numberFromDescription(mapsText, ["Google reviews", "reviews", "ulasan"]), reviews, warnings: mapsWarnings },
      analysis,
    };
  } finally {
    await browser.close();
  }
}
