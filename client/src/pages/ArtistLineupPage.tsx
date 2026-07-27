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
import { ArrowLeft, Plus, Trash2, Instagram, MapPin } from "lucide-react";

export default function ArtistLineupPage() {
  const { isAuthenticated } = useAuth();
  const { selectedCompetitor } = useCompetitor();
  const [, setLocation] = useLocation();
  const [addOpen, setAddOpen] = useState(false);

  const [artistName, setArtistName] = useState("");
  const [artistType, setArtistType] = useState("");
  const [engagementImpact, setEngagementImpact] = useState("");
  const [visitImpact, setVisitImpact] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [notes, setNotes] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceType, setSourceType] = useState<"instagram" | "gmaps" | "other">("instagram");
  const [commentQuote, setCommentQuote] = useState("");

  const { data: entries, refetch } = trpc.artistLineup.list.useQuery(
    { competitorId: selectedCompetitor?.id || 0 },
    { enabled: !!selectedCompetitor }
  );

  const addMutation = trpc.artistLineup.add.useMutation({
    onSuccess: () => { toast.success("Artist entry added"); setAddOpen(false); resetForm(); refetch(); },
    onError: () => toast.error("Failed to add entry"),
  });

  const deleteMutation = trpc.artistLineup.delete.useMutation({
    onSuccess: () => { toast.success("Entry deleted"); refetch(); },
    onError: () => toast.error("Failed to delete"),
  });

  const resetForm = () => {
    setArtistName(""); setArtistType(""); setEngagementImpact(""); setVisitImpact("");
    setEventDate(""); setNotes(""); setSourceUrl(""); setSourceType("instagram"); setCommentQuote("");
  };

  const sortedEntries = entries ? [...entries].sort((a, b) => (b.engagementImpact || 0) - (a.engagementImpact || 0)) : [];

  if (!isAuthenticated) return <div className="min-h-screen flex items-center justify-center"><Button onClick={() => startLogin()} className="cyber-btn">Sign In</Button></div>;
  if (!selectedCompetitor) return <div className="min-h-screen flex flex-col items-center justify-center"><p className="text-muted-foreground mb-4">No competitor selected</p><Button onClick={() => setLocation("/")} className="cyber-btn">Back</Button></div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center gap-4 p-5 border-b border-border">
        <button onClick={() => setLocation("/")} className="text-muted-foreground hover:text-foreground"><ArrowLeft className="w-5 h-5" /></button>
        <div>
          <h2 className="font-heading text-lg neon-text-pink tracking-wide">Artist Lineup Impact</h2>
          <p className="text-xs text-muted-foreground">{selectedCompetitor.name}</p>
        </div>
      </header>

      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-muted-foreground">Artists ranked by engagement & visit impact</p>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="cyber-btn gap-2"><Plus className="w-4 h-4" /> Add Artist</Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-lg">
              <DialogHeader>
                <DialogTitle className="font-heading neon-text-cyan text-sm">Add Artist Lineup Entry</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 mt-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[11px] tracking-wide">Artist Name *</Label>
                    <Input value={artistName} onChange={(e) => setArtistName(e.target.value)} placeholder="e.g. DJ Snake" className="mt-1 bg-input border-border text-sm" />
                  </div>
                  <div>
                    <Label className="text-[11px] tracking-wide">Artist Type</Label>
                    <Input value={artistType} onChange={(e) => setArtistType(e.target.value)} placeholder="e.g. DJ, Band, MC" className="mt-1 bg-input border-border text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-[11px] tracking-wide">Engagement Impact</Label>
                    <Input type="number" value={engagementImpact} onChange={(e) => setEngagementImpact(e.target.value)} placeholder="0-100" className="mt-1 bg-input border-border text-sm" />
                  </div>
                  <div>
                    <Label className="text-[11px] tracking-wide">Visit Impact</Label>
                    <Input type="number" value={visitImpact} onChange={(e) => setVisitImpact(e.target.value)} placeholder="0-100" className="mt-1 bg-input border-border text-sm" />
                  </div>
                  <div>
                    <Label className="text-[11px] tracking-wide">Event Date</Label>
                    <Input value={eventDate} onChange={(e) => setEventDate(e.target.value)} placeholder="e.g. Jan 15, 2024" className="mt-1 bg-input border-border text-sm" />
                  </div>
                </div>
                <div>
                  <Label className="text-[11px] tracking-wide">Notes</Label>
                  <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Impact observations..." className="mt-1 bg-input border-border text-sm min-h-[50px]" />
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
                  <Textarea value={commentQuote} onChange={(e) => setCommentQuote(e.target.value)} placeholder='"This artist always fills the venue..."' className="mt-1 bg-input border-border text-sm min-h-[50px]" />
                </div>
                <Button onClick={() => addMutation.mutate({ competitorId: selectedCompetitor.id, artistName, artistType, engagementImpact: Number(engagementImpact) || 0, visitImpact: Number(visitImpact) || 0, eventDate, notes, sourceUrl, sourceType, commentQuote })} disabled={!artistName || addMutation.isPending} className="w-full cyber-btn text-sm">{addMutation.isPending ? "Saving..." : "Save Entry"}</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {sortedEntries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-2 text-[10px] uppercase tracking-widest text-muted-foreground font-heading">#</th>
                  <th className="text-left py-3 px-2 text-[10px] uppercase tracking-widest text-muted-foreground font-heading">Artist</th>
                  <th className="text-left py-3 px-2 text-[10px] uppercase tracking-widest text-muted-foreground font-heading">Type</th>
                  <th className="text-left py-3 px-2 text-[10px] uppercase tracking-widest text-muted-foreground font-heading">Date</th>
                  <th className="text-left py-3 px-2 text-[10px] uppercase tracking-widest text-muted-foreground font-heading">Engagement</th>
                  <th className="text-left py-3 px-2 text-[10px] uppercase tracking-widest text-muted-foreground font-heading">Visit Impact</th>
                  <th className="text-left py-3 px-2 text-[10px] uppercase tracking-widest text-muted-foreground font-heading">Source</th>
                  <th className="py-3 px-2 w-8"></th>
                </tr>
              </thead>
              <tbody>
                {sortedEntries.map((entry, idx) => (
                  <tr key={entry.id} className="border-b border-border/50 hover:bg-accent/20 transition-colors">
                    <td className="py-3 px-2 neon-text-cyan font-heading text-xs">{idx + 1}</td>
                    <td className="py-3 px-2 font-medium text-foreground">{entry.artistName}</td>
                    <td className="py-3 px-2 text-xs text-muted-foreground">{entry.artistType || "-"}</td>
                    <td className="py-3 px-2 text-xs text-muted-foreground">{entry.eventDate || "-"}</td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden"><div className="h-full rounded-full bg-neon-pink" style={{ width: `${Math.min(entry.engagementImpact || 0, 100)}%` }} /></div>
                        <span className="text-xs text-neon-pink">{entry.engagementImpact}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden"><div className="h-full rounded-full bg-neon-cyan" style={{ width: `${Math.min(entry.visitImpact || 0, 100)}%` }} /></div>
                        <span className="text-xs text-neon-cyan">{entry.visitImpact}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      {entry.sourceUrl && <a href={entry.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-neon-cyan hover:underline flex items-center gap-1">{entry.sourceType === "instagram" ? <Instagram className="w-3 h-3" /> : <MapPin className="w-3 h-3" />} Link</a>}
                      {entry.commentQuote && <p className="text-[10px] italic text-muted-foreground mt-1 truncate max-w-[150px]">"{entry.commentQuote}"</p>}
                    </td>
                    <td className="py-3 px-2"><button onClick={() => deleteMutation.mutate({ id: entry.id })} className="text-muted-foreground hover:text-destructive"><Trash2 className="w-4 h-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16"><p className="text-muted-foreground text-sm">No artist lineup data yet</p><p className="text-xs text-muted-foreground/60 mt-1">Click "Add Artist" to start</p></div>
        )}
      </div>
    </div>
  );
}
