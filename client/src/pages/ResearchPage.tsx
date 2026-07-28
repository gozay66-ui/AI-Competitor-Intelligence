import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { trpc } from "@/lib/trpc";
import { Download, LoaderCircle, MapPin, Instagram, Sparkles, Users, CalendarDays, Music2, Clock3, TrendingUp, Brain, ArrowLeft, FileText } from "lucide-react";
import { useState } from "react";

type Result = NonNullable<ReturnType<typeof trpc.research.start.useMutation>["data"]>;

export default function ResearchPage() {
  const [instagramUrl, setInstagramUrl] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");
  const [periodDays, setPeriodDays] = useState<30 | 90 | 180>(30);
  const [result, setResult] = useState<Result | null>(null);
  const research = trpc.research.start.useMutation({ onSuccess: setResult });
  const error = research.error?.message;

  if (result) return <ResearchDashboard result={result} onNewResearch={() => setResult(null)} />;

  function startResearch(event: React.FormEvent) {
    event.preventDefault();
    setResult(null);
    research.mutate({ instagramUrl, googleMapsUrl, periodDays });
  }

  return <main className="min-h-screen bg-background px-4 py-10 sm:px-6">
    <div className="mx-auto max-w-3xl">
      <header className="mb-8 text-center">
        <p className="text-xs tracking-[0.28em] text-neon-cyan">COMPETITOR INTELLIGENCE</p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Riset kompetitor, tanpa sign in</h1>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Masukkan dua tautan publik. Sistem mengumpulkan data yang tersedia, membersihkannya, lalu membuat ringkasan dan dashboard.</p>
      </header>

      <form onSubmit={startResearch} className="overflow-hidden rounded-lg border border-border bg-card shadow-2xl">
        <section className="space-y-3 border-b border-border p-6">
          <Label htmlFor="instagram" className="flex items-center gap-2 text-base"><Instagram className="h-4 w-4 text-neon-pink" />Masukkan Instagram Competitor</Label>
          <Input id="instagram" required type="url" value={instagramUrl} onChange={e => setInstagramUrl(e.target.value)} placeholder="https://instagram.com/xxxx" className="h-11 bg-input" />
        </section>
        <section className="space-y-3 border-b border-border p-6">
          <Label htmlFor="maps" className="flex items-center gap-2 text-base"><MapPin className="h-4 w-4 text-neon-cyan" />Masukkan Google Maps</Label>
          <Input id="maps" required type="url" value={googleMapsUrl} onChange={e => setGoogleMapsUrl(e.target.value)} placeholder="https://maps.google.com/..." className="h-11 bg-input" />
        </section>
        <section className="space-y-4 border-b border-border p-6">
          <Label className="text-base">Pilih periode</Label>
          <RadioGroup value={String(periodDays)} onValueChange={value => setPeriodDays(Number(value) as 30 | 90 | 180)} className="flex gap-5">
            {[30, 90, 180].map(days => <div key={days} className="flex items-center gap-2"><RadioGroupItem value={String(days)} id={`period-${days}`} /><Label htmlFor={`period-${days}`} className="font-normal">{days} hari</Label></div>)}
          </RadioGroup>
        </section>
        <section className="p-6 text-center">
          <Button type="submit" disabled={research.isPending} className="cyber-btn min-w-52 gap-2 py-6 text-base">
            {research.isPending ? <><LoaderCircle className="h-4 w-4 animate-spin" />Mengumpulkan data...</> : <><Sparkles className="h-4 w-4" />Start Research</>}
          </Button>
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        </section>
      </form>

      <p className="mt-4 text-center text-xs text-muted-foreground">Tanpa API berbayar. Jika Ollama lokal tersedia, set <code>OLLAMA_MODEL</code> untuk analisis AI lokal; bila tidak, aplikasi memakai analisis heuristik gratis.</p>

    </div>
  </main>;
}

function DataCard({ title, items, warnings }: { title: string; items: [string, string][]; warnings: string[] }) {
  return <article className="rounded-lg border border-border bg-card p-5"><h3 className="font-heading text-lg text-neon-cyan">{title}</h3><dl className="mt-4 space-y-3">{items.map(([label, value]) => <div key={label} className="flex justify-between gap-4 border-b border-border/60 pb-2 text-sm"><dt className="text-muted-foreground">{label}</dt><dd className="max-w-[60%] text-right">{value}</dd></div>)}</dl>{warnings.map(warning => <p key={warning} className="mt-4 text-xs text-amber-400">{warning}</p>)}</article>;
}

function ResearchDashboard({ result, onNewResearch }: { result: Result; onNewResearch: () => void }) {
  const [active, setActive] = useState("Overview");
  const nav = [
    ["Overview", Users], ["Target Market", Users], ["Event Types", CalendarDays], ["Artist Lineup", Music2],
    ["Peak Hours", Clock3], ["Top Sales", TrendingUp], ["AI Intelligence", Brain],
  ] as const;
  const name = result.instagram.title || result.googleMaps.title || "Competitor";
  const period = result.periodDays === 30 ? "1 Bulan" : result.periodDays === 90 ? "3 Bulan" : "6 Bulan";

  return <div className="flex min-h-screen bg-background" id="research-report">
    <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card md:flex">
      <div className="border-b border-border p-4"><h1 className="font-heading text-lg font-bold"><span className="neon-text-cyan">NEON</span><span className="neon-text-pink">INTEL</span></h1><p className="mt-1 text-[10px] text-muted-foreground">Competitor Intelligence</p></div>
      <div className="border-b border-border p-4"><p className="text-[10px] tracking-widest text-muted-foreground">ACTIVE COMPETITOR</p><p className="mt-2 truncate text-sm font-semibold">{name}</p><p className="mt-1 truncate text-xs text-neon-pink">{result.instagram.url.replace(/^https?:\/\/(www\.)?/, "")}</p></div>
      <div className="border-b border-border p-4"><p className="text-[10px] tracking-widest text-muted-foreground">TIMELINE RISET</p><div className="mt-3 flex justify-between text-[10px]"><span>1 Bulan</span><span className="rounded border border-primary bg-primary/15 px-3 py-1 text-primary">{period}</span><span>6 Bulan</span></div></div>
      <nav className="flex-1 space-y-1 p-3">{nav.map(([label, Icon]) => <button key={label} onClick={() => setActive(label)} className={`flex w-full items-center gap-3 rounded px-3 py-3 text-left text-sm ${active === label ? "border border-primary/50 bg-primary/15 text-primary" : "text-muted-foreground hover:bg-accent/30 hover:text-foreground"}`}><Icon className="h-4 w-4" />{label}</button>)}</nav>
      <div className="border-t border-border p-4"><div className="flex items-center justify-between"><p className="text-[10px] tracking-widest text-muted-foreground">SAVED COMPETITORS</p><button onClick={onNewResearch} className="rounded bg-primary px-3 py-1 text-sm text-primary-foreground">+</button></div><p className="mt-4 truncate text-xs text-muted-foreground">{name}</p></div>
    </aside>
    <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs tracking-[0.25em] text-neon-cyan">{active.toUpperCase()}</p><h2 className="mt-2 text-2xl font-bold">{active === "Overview" ? "Competitor Intelligence Overview" : active}</h2><p className="mt-1 text-sm text-muted-foreground">{name} · {result.periodDays} hari terakhir</p></div><div className="flex gap-2"><Button variant="outline" onClick={onNewResearch} className="gap-2"><ArrowLeft className="h-4 w-4" />Riset Baru</Button><Button variant="outline" onClick={() => window.print()} className="gap-2"><Download className="h-4 w-4" />Export PDF</Button></div></div>
        {active === "Overview" ? <Overview result={result} /> : <ResearchModule active={active} result={result} />}
      </div>
    </main>
  </div>;
}

function Overview({ result }: { result: Result }) {
  return <div className="space-y-6">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Metric label="Instagram followers" value={result.instagram.followers ?? "—"} detail="data profil publik" />
      <Metric label="Post publik" value={String(result.instagram.posts.length)} detail={`dari ${result.instagram.totalPosts ?? "—"} total post`} />
      <Metric label="Google rating" value={result.googleMaps.rating ?? "—"} detail={`${result.googleMaps.reviewCount ?? "—"} ulasan`} />
      <Metric label="Ulasan terbaca" value={String(result.googleMaps.reviews.length)} detail="data publik terkumpul" />
    </div>
    <div className="grid gap-6 lg:grid-cols-2"><DataCard title="Instagram" items={[["Profil", result.instagram.title], ["Followers", result.instagram.followers ?? "Tidak tersedia"], ["Total post", result.instagram.totalPosts ?? "Tidak tersedia"], ["Post publik terbaca", String(result.instagram.posts.length)]]} warnings={result.instagram.warnings} /><DataCard title="Google Maps" items={[["Tempat", result.googleMaps.title], ["Rating", result.googleMaps.rating ?? "Tidak tersedia"], ["Jumlah ulasan", result.googleMaps.reviewCount ?? "Tidak tersedia"], ["Ulasan terbaca", String(result.googleMaps.reviews.length)]]} warnings={result.googleMaps.warnings} /></div>
    <article className="rounded-lg border border-border bg-card p-6"><div className="flex items-center gap-2"><Brain className="h-5 w-5 text-neon-cyan" /><p className="text-xs tracking-widest text-neon-cyan">ANALISIS {result.analysis.mode === "ollama" ? "AI LOKAL" : "BERBASIS DATA PUBLIK"}</p></div><p className="mt-3 text-sm text-muted-foreground">{result.analysis.dataQuality}</p><p className="mt-3 whitespace-pre-wrap leading-7">{result.analysis.summary}</p><h3 className="mt-5 font-semibold">Peluang</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">{result.analysis.opportunities.map(item => <li key={item}>{item}</li>)}</ul>{result.analysis.contentThemes.length > 0 && <div className="mt-5 flex flex-wrap gap-2">{result.analysis.contentThemes.map(theme => <span key={theme} className="rounded-full bg-primary/15 px-3 py-1 text-xs text-primary">{theme}</span>)}</div>}</article>
  </div>;
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) { return <article className="rounded-lg border border-border bg-card p-5"><p className="text-xs tracking-wider text-muted-foreground">{label.toUpperCase()}</p><p className="mt-3 text-3xl font-bold text-neon-cyan">{value}</p><p className="mt-2 text-xs text-muted-foreground">{detail}</p></article>; }

function ResearchModule({ active, result }: { active: string; result: Result }) { const sourceCount = result.instagram.posts.length + result.googleMaps.reviews.length; return <section className="rounded-lg border border-border bg-card p-8"><FileText className="h-8 w-8 text-neon-cyan" /><h3 className="mt-4 text-xl font-semibold">{active}</h3><p className="mt-2 max-w-xl text-muted-foreground">Modul ini menggunakan {sourceCount} sumber publik yang berhasil dikumpulkan dari Instagram dan Google Maps. Pilih Overview untuk melihat ringkasan dan kualitas data.</p></section>; }
