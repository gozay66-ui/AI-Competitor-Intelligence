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
import { ArrowLeft, Plus, Trash2, ExternalLink, Instagram, MapPin } from "lucide-react";

export default function TargetMarketPage() {
  const { isAuthenticated } = useAuth();
  const { selectedCompetitor } = useCompetitor();
  const [, setLocation] = useLocation();
  const [addOpen, setAddOpen] = useState(false);

  // Form state
  const [ageRange, setAgeRange] = useState("");
  const [genderSplit, setGenderSplit] = useState("");
  const [interests, setInterests] = useState("");
  const [demographicNote, setDemographicNote] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceType, setSourceType] = useState<"instagram" | "gmaps" | "other">("instagram");
  const [commentQuote, setCommentQuote] = useState("");

  const { data: entries, refetch } = trpc.targetMarket.list.useQuery(
    { competitorId: selectedCompetitor?.id || 0 },
    { enabled: !!selectedCompetitor }
  );

  const addMutation = trpc.targetMarket.add.useMutation({
    onSuccess: () => {
      toast.success("Data entry added");
      setAddOpen(false);
      resetForm();
      refetch();
    },
    onError: () => toast.error("Failed to add entry"),
  });

  const deleteMutation = trpc.targetMarket.delete.useMutation({
    onSuccess: () => { toast.success("Entry deleted"); refetch(); },
    onError: () => toast.error("Failed to delete"),
  });

  const resetForm = () => {
    setAgeRange(""); setGenderSplit(""); setInterests("");
    setDemographicNote(""); setSourceUrl(""); setSourceType("instagram"); setCommentQuote("");
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Button onClick={() => startLogin()} className="cyber-btn">Sign In</Button>
      </div>
    );
  }

  if (!selectedCompetitor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <p className="text-muted-foreground mb-4">No competitor selected</p>
        <Button onClick={() => setLocation("/")} className="cyber-btn">Back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center gap-4 p-5 border-b border-border">
        <button onClick={() => setLocation("/")} className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h2 className="font-heading text-lg neon-text-pink tracking-wide">Target Market</h2>
          <p className="text-xs text-muted-foreground">{selectedCompetitor.name}</p>
        </div>
      </header>

      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-muted-foreground">
            Demographic breakdown with supporting evidence from IG & GMaps
          </p>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="cyber-btn gap-2">
                <Plus className="w-4 h-4" /> Add Entry
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-w-lg">
              <DialogHeader>
                <DialogTitle className="font-heading neon-text-cyan text-sm">Add Target Market Entry</DialogTitle>
              </DialogHeader>
              <div className="space-y-3 mt-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[11px] tracking-wide">Age Range</Label>
                    <Input value={ageRange} onChange={(e) => setAgeRange(e.target.value)}
                      placeholder="e.g. 21-30" className="mt-1 bg-input border-border text-sm" />
                  </div>
                  <div>
                    <Label className="text-[11px] tracking-wide">Gender Split</Label>
                    <Input value={genderSplit} onChange={(e) => setGenderSplit(e.target.value)}
                      placeholder="e.g. 60% F / 40% M" className="mt-1 bg-input border-border text-sm" />
                  </div>
                </div>
                <div>
                  <Label className="text-[11px] tracking-wide">Interests</Label>
                  <Input value={interests} onChange={(e) => setInterests(e.target.value)}
                    placeholder="e.g. EDM, Streetwear, Cocktails" className="mt-1 bg-input border-border text-sm" />
                </div>
                <div>
                  <Label className="text-[11px] tracking-wide">Notes</Label>
                  <Textarea value={demographicNote} onChange={(e) => setDemographicNote(e.target.value)}
                    placeholder="Additional demographic observations..." className="mt-1 bg-input border-border text-sm min-h-[50px]" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-[11px] tracking-wide">Source Type</Label>
                    <select
                      value={sourceType}
                      onChange={(e) => setSourceType(e.target.value as any)}
                      className="mt-1 w-full bg-input border-border rounded px-3 py-2 text-sm"
                    >
                      <option value="instagram">Instagram</option>
                      <option value="gmaps">Google Maps</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-[11px] tracking-wide">Source URL</Label>
                    <Input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)}
                      placeholder="https://..." className="mt-1 bg-input border-border text-sm" />
                  </div>
                </div>
                <div>
                  <Label className="text-[11px] tracking-wide">Comment Quote</Label>
                  <Textarea value={commentQuote} onChange={(e) => setCommentQuote(e.target.value)}
                    placeholder='"Awesome crowd, mostly young professionals..."' className="mt-1 bg-input border-border text-sm min-h-[50px]" />
                </div>
                <Button
                  onClick={() => addMutation.mutate({
                    competitorId: selectedCompetitor.id, ageRange, genderSplit, interests,
                    demographicNote, sourceUrl, sourceType, commentQuote,
                  })}
                  disabled={addMutation.isPending}
                  className="w-full cyber-btn text-sm"
                >
                  {addMutation.isPending ? "Saving..." : "Save Entry"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {entries && entries.length > 0 ? (
          <div className="space-y-4">
            {entries.map((entry) => (
              <div key={entry.id} className="cyber-card hud-corner p-4 rounded-lg">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex gap-3 flex-wrap mb-2">
                      {entry.ageRange && (
                        <span className="px-2 py-0.5 rounded text-xs bg-neon-pink/10 border border-neon-pink/30 neon-text-pink">
                          Age: {entry.ageRange}
                        </span>
                      )}
                      {entry.genderSplit && (
                        <span className="px-2 py-0.5 rounded text-xs bg-neon-cyan/10 border border-neon-cyan/30 neon-text-cyan">
                          {entry.genderSplit}
                        </span>
                      )}
                    </div>
                    {entry.interests && (
                      <p className="text-sm text-foreground mb-2">
                        <span className="text-muted-foreground text-xs">Interests:</span> {entry.interests}
                      </p>
                    )}
                    {entry.demographicNote && (
                      <p className="text-xs text-muted-foreground mb-3">{entry.demographicNote}</p>
                    )}
                    {/* Source Reference */}
                    {(entry.sourceUrl || entry.commentQuote) && (
                      <div className="mt-3 pt-3 border-t border-border/50">
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Source Evidence</p>
                        <div className="flex items-center gap-2">
                          {entry.sourceUrl && (
                            <a href={entry.sourceUrl} target="_blank" rel="noopener noreferrer"
                              className="flex items-center gap-1 text-xs text-neon-cyan hover:underline">
                              {entry.sourceType === "instagram" ? <Instagram className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                              {entry.sourceUrl}
                            </a>
                          )}
                        </div>
                        {entry.commentQuote && (
                          <blockquote className="mt-2 pl-3 border-l-2 border-neon-pink/30 text-xs italic text-muted-foreground">
                            "{entry.commentQuote}"
                          </blockquote>
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => deleteMutation.mutate({ id: entry.id })}
                    className="text-muted-foreground hover:text-destructive transition-colors p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <p className="text-muted-foreground text-sm">No target market data yet</p>
            <p className="text-xs text-muted-foreground/60 mt-1">Click "Add Entry" to start collecting demographic insights</p>
          </div>
        )}
      </div>
    </div>
  );
}
