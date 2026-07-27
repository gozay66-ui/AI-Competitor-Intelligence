import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { useCompetitor } from "@/contexts/CompetitorContext";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { ArrowLeft, Plus, Trash2, Instagram, MapPin, TrendingUp } from "lucide-react";

export default function TopSalesPage() {
  const { isAuthenticated } = useAuth();
  const { selectedCompetitor } = useCompetitor();
  const [, setLocation] = useLocation();
  const [addOpen, setAddOpen] = useState(false);

  const [periodName, setPeriodName] = useState("");
  const [eventType, setEventType] = useState("");
  const [revenue, setRevenue] = useState("");
  const [ticketSales, setTicketSales] = useState("");
  const [performanceMetric, setPerformanceMetric] = useState("");
  const [notes, setNotes] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceType, setSourceType] = useState<"instagram" | "gmaps" | "other">("instagram");
  const [commentQuote, setCommentQuote] = useState("");

  const { data: entries, refetch } = trpc.topSales.list.useQuery(
    { competitorId: selectedCompetitor?.id || 0 },
    { enabled: !!selectedCompetitor }
  );

  const addMutation = trpc.topSales.add.useMutation({
    onSuccess: () => { toast.success("Sales entry added"); setAddOpen(false); resetForm(); refetch(); },
    onError: () => toast.error("Failed to add entry"),
  });

  const deleteMutation = trpc.topSales.delete.useMutation({
    onSuccess: () => { toast.success("Entry deleted"); refetch(); },
    onError: () => toast.error("Failed to delete"),
  });

  const resetForm = () => {
    setPeriodName(""); setEventType(""); setRevenue(""); setTicketSales("");
    setPerformanceMetric(""); setNotes(""); setSourceUrl(""); setSourceType("instagram"); setCommentQuote("");
  };

  const sortedEntries = entries ? [...entries].sort((a, b) => {
    const aRev = parseFloat(a.revenue?.replace(/[^0-9.]/g, "") || "0") || 0;
    const bRev = parseFloat(b.revenue?.replace(/[^0-9.]/g, "") || "0") || 0;
    return bRev - aRev;
  }) : [];

  if (!isAuthenticated) return <div className="min-h-screen flex items-center justify-center"><Button onClick={() => startLogin()} className="cyber-btn">Sign In</Button></div>;
  if (!selectedCompetitor) return <div className="min-h-screen flex flex-col items-center justify-center"><p className="text-muted-foreground mb-4">No competitor selected</p><Button onClick={() => setLocation("/")} className="cyber-btn">Back</Button></div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center gap-4 p-5 border-b border-border">
        <button onClick={() => setLocation("/")} className="text-muted-foreground hover:text-foreground"><ArrowLeft className="w-5 h-5" /></button>
        <div>
          <h2 className="font-heading text-lg neon-text-pink tracking-wide">Top Sales Data</h2>
          <p className="text-xs text-muted-foreground">{selectedCompetitor.name}</p>
        </div>
      </header>

      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-muted-foreground">Highest-performing periods and revenue data</p>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="cyber-btn gap-2"><Plus className="w-4 h-4" /> Add Sales Entry</Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-lg">
              <DialogHeader>
                <DialogTitle className="font-heading neon-text-cyan text-sm">Add Top Sales Entry</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 mt-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[11px] tracking-wide">Period/Event Name *</Label>
                    <Input value={periodName} onChange={(e) => setPeriodName(e.target.value)} placeholder="e.g. NYE 2024" className="mt-1 bg-input border-border text-sm" />
                  </div>
                  <div>
                    <Label className="text-[11px] tracking-wide">Event Type</Label>
                    <Input value={eventType} onChange={(e) => setEventType(e.target.value)} placeholder="e.g. Festival" className="mt-1 bg-input border-border text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[11px] tracking-wide">Revenue</Label>
                    <Input value={revenue} onChange={(e) => setRevenue(e.target.value)} placeholder="e.g. Rp 500,000,000" className="mt-1 bg-input border-border text-sm" />
                  </div>
                  <div>
                    <Label className="text-[11px] tracking-wide">Ticket Sales</Label>
                    <Input value={ticketSales} onChange={(e) => setTicketSales(e.target.value)} placeholder="e.g. 2,500 tickets" className="mt-1 bg-input border-border text-sm" />
                  </div>
                </div>
                <div>
                  <Label className="text-[11px] tracking-wide">Performance Metric</Label>
                  <Textarea value={performanceMetric} onChange={(e) => setPerformanceMetric(e.target.value)} placeholder="e.g. Sold out in 3 hours" className="mt-1 bg-input border-border text-sm min-h-[50px]" />
                </div>
                <div>
                  <Label className="text-[11px] tracking-wide">Notes</Label>
                  <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional observations..." className="mt-1 bg-input border-border text-sm min-h-[50px]" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[11px] tracking-wide">Source Type</Label>
                    <select value={sourceType} onChange={(e) => setSourceType(e.target.value as any)} className="mt-1 w-full bg-input border-border rounded px-3 py-2 text-sm">
                      <option value="instagram">Instagram</option><option value="gmaps">Google Maps</option><option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-[11px] tracking-wide">Source URL</Label>
                    <Input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://..." className="mt-1 bg-input border-border text-sm" />
                  </div>
                </div>
                <div>
                  <Label className="text-[11px] tracking-wide">Comment Quote</Label>
                  <Textarea value={commentQuote} onChange={(e) => setCommentQuote(e.target.value)} placeholder='"Incredible value for money..."' className="mt-1 bg-input border-border text-sm min-h-[50px]" />
                </div>
                <Button onClick={() => addMutation.mutate({ competitorId: selectedCompetitor.id, periodName, eventType, revenue, ticketSales, performanceMetric, notes, sourceUrl, sourceType, commentQuote })} disabled={!periodName || addMutation.isPending} className="w-full cyber-btn text-sm">{addMutation.isPending ? "Saving..." : "Save Entry"}</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {sortedEntries.length > 0 ? (
          <div className="space-y-4">
            {sortedEntries.map((entry, idx) => (
              <div key={entry.id} className="cyber-card hud-corner p-4 rounded-lg">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-heading text-xs neon-text-cyan w-6">#{idx + 1}</span>
                      <h4 className="font-heading text-sm text-foreground">{entry.periodName}</h4>
                      {entry.eventType && <span className="px-2 py-0.5 rounded text-[10px] bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan">{entry.eventType}</span>}
                    </div>
                    <div className="flex gap-4 mb-2">
                      {entry.revenue && (
                        <div className="flex items-center gap-1">
                          <TrendingUp className="w-3 h-3 text-neon-pink" />
                          <span className="text-xs text-neon-pink font-medium">{entry.revenue}</span>
                        </div>
                      )}
                      {entry.ticketSales && (
                        <span className="text-xs text-neon-cyan">Tickets: {entry.ticketSales}</span>
                      )}
                    </div>
                    {entry.performanceMetric && <p className="text-xs text-foreground/70 mb-1">{entry.performanceMetric}</p>}
                    {entry.notes && <p className="text-xs text-muted-foreground mb-2">{entry.notes}</p>}
                    {(entry.sourceUrl || entry.commentQuote) && (
                      <div className="mt-3 pt-3 border-t border-border/50">
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Source</p>
                        {entry.sourceUrl && (
                          <a href={entry.sourceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-neon-cyan hover:underline">
                            {entry.sourceType === "instagram" ? <Instagram className="w-3 h-3" /> : <MapPin className="w-3 h-3" />} {entry.sourceUrl}
                          </a>
                        )}
                        {entry.commentQuote && <blockquote className="mt-2 pl-3 border-l-2 border-neon-pink/30 text-xs italic text-muted-foreground">"{entry.commentQuote}"</blockquote>}
                      </div>
                    )}
                  </div>
                  <button onClick={() => deleteMutation.mutate({ id: entry.id })} className="text-muted-foreground hover:text-destructive p-1"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16"><p className="text-muted-foreground text-sm">No sales data yet</p><p className="text-xs text-muted-foreground/60 mt-1">Click "Add Sales Entry" to start tracking revenue</p></div>
        )}
      </div>
    </div>
  );
}
