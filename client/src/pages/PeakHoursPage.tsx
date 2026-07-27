import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { useCompetitor } from "@/contexts/CompetitorContext";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { ArrowLeft, Plus, Trash2, Instagram, MapPin } from "lucide-react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const TIME_SLOTS = ["18:00-19:00", "19:00-20:00", "20:00-21:00", "21:00-22:00", "22:00-23:00", "23:00-00:00", "00:00-01:00", "01:00-02:00", "02:00-03:00", "03:00-04:00"];

const TRAFFIC_COLORS: Record<string, string> = {
  very_high: "bg-neon-pink/80 border-neon-pink",
  high: "bg-neon-pink/50 border-neon-pink/70",
  medium: "bg-neon-cyan/40 border-neon-cyan/60",
  low: "bg-muted border-border",
};

export default function PeakHoursPage() {
  const { isAuthenticated } = useAuth();
  const { selectedCompetitor } = useCompetitor();
  const [, setLocation] = useLocation();
  const [addOpen, setAddOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState<number | null>(null);
  const [detailQuote, setDetailQuote] = useState("");

  const [dayOfWeek, setDayOfWeek] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [trafficLevel, setTrafficLevel] = useState<"low" | "medium" | "high" | "very_high">("medium");
  const [notes, setNotes] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [sourceType, setSourceType] = useState<"instagram" | "gmaps" | "other">("instagram");
  const [commentQuote, setCommentQuote] = useState("");

  const { data: entries, refetch } = trpc.peakHours.list.useQuery(
    { competitorId: selectedCompetitor?.id || 0 },
    { enabled: !!selectedCompetitor }
  );

  const addMutation = trpc.peakHours.add.useMutation({
    onSuccess: () => { toast.success("Peak hour entry added"); setAddOpen(false); resetForm(); refetch(); },
    onError: () => toast.error("Failed to add entry"),
  });

  const deleteMutation = trpc.peakHours.delete.useMutation({
    onSuccess: () => { toast.success("Entry deleted"); refetch(); },
    onError: () => toast.error("Failed to delete"),
  });

  const resetForm = () => {
    setDayOfWeek(""); setTimeSlot(""); setTrafficLevel("medium");
    setNotes(""); setSourceUrl(""); setSourceType("instagram"); setCommentQuote("");
  };

  const heatmapData = useMemo(() => {
    if (!entries) return {};
    const map: Record<string, any> = {};
    entries.forEach(e => {
      const key = `${e.dayOfWeek}|${e.timeSlot}`;
      map[key] = e;
    });
    return map;
  }, [entries]);

  if (!isAuthenticated) return <div className="min-h-screen flex items-center justify-center"><Button onClick={() => startLogin()} className="cyber-btn">Sign In</Button></div>;
  if (!selectedCompetitor) return <div className="min-h-screen flex flex-col items-center justify-center"><p className="text-muted-foreground mb-4">No competitor selected</p><Button onClick={() => setLocation("/")} className="cyber-btn">Back</Button></div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center gap-4 p-5 border-b border-border">
        <button onClick={() => setLocation("/")} className="text-muted-foreground hover:text-foreground"><ArrowLeft className="w-5 h-5" /></button>
        <div>
          <h2 className="font-heading text-lg neon-text-pink tracking-wide">Peak Days & Hours</h2>
          <p className="text-xs text-muted-foreground">{selectedCompetitor.name}</p>
        </div>
      </header>

      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-muted-foreground">Traffic heatmap showing peak visiting times</p>
          <div className="flex gap-2">
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <div className="w-3 h-3 rounded bg-muted border border-border" /> Low
              <div className="w-3 h-3 rounded bg-neon-cyan/40 border border-neon-cyan/60 ml-1" /> Medium
              <div className="w-3 h-3 rounded bg-neon-pink/50 border border-neon-pink/70 ml-1" /> High
              <div className="w-3 h-3 rounded bg-neon-pink/80 border border-neon-pink ml-1" /> Very High
            </div>
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="cyber-btn gap-2"><Plus className="w-4 h-4" /> Add Time Slot</Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border max-w-lg">
                <DialogHeader>
                  <DialogTitle className="font-heading neon-text-cyan text-sm">Add Peak Hours Entry</DialogTitle>
                </DialogHeader>
                <div className="space-y-3 mt-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-[11px] tracking-wide">Day of Week *</Label>
                      <select value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value)} className="mt-1 w-full bg-input border-border rounded px-3 py-2 text-sm">
                        <option value="">Select day</option>
                        {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div>
                      <Label className="text-[11px] tracking-wide">Time Slot *</Label>
                      <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} className="mt-1 w-full bg-input border-border rounded px-3 py-2 text-sm">
                        <option value="">Select slot</option>
                        {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <Label className="text-[11px] tracking-wide">Traffic Level</Label>
                    <select value={trafficLevel} onChange={(e) => setTrafficLevel(e.target.value as any)} className="mt-1 w-full bg-input border-border rounded px-3 py-2 text-sm">
                      <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="very_high">Very High</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-[11px] tracking-wide">Notes</Label>
                    <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Traffic observations..." className="mt-1 bg-input border-border text-sm min-h-[50px]" />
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
                    <Textarea value={commentQuote} onChange={(e) => setCommentQuote(e.target.value)} placeholder='"Always packed on Saturday nights..."' className="mt-1 bg-input border-border text-sm min-h-[50px]" />
                  </div>
                  <Button onClick={() => addMutation.mutate({ competitorId: selectedCompetitor.id, dayOfWeek, timeSlot, trafficLevel, notes, sourceUrl, sourceType, commentQuote })} disabled={!dayOfWeek || !timeSlot || addMutation.isPending} className="w-full cyber-btn text-sm">{addMutation.isPending ? "Saving..." : "Save Entry"}</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Heatmap */}
        <div className="overflow-x-auto mb-8">
          <div className="min-w-[700px]">
            <div className="grid grid-cols-[100px_repeat(10,1fr)] gap-1">
              <div className="text-[9px] text-muted-foreground font-heading uppercase tracking-wider pt-6">Day \ Time</div>
              {TIME_SLOTS.map(t => (
                <div key={t} className="text-[8px] text-muted-foreground text-center font-heading">{t}</div>
              ))}
              {DAYS.map(day => (
                <>
                  <div key={day} className="text-[10px] text-foreground font-heading py-2">{day.slice(0, 3)}</div>
                  {TIME_SLOTS.map(slot => {
                    const key = `${day}|${slot}`;
                    const entry = heatmapData[key];
                    const level = entry?.trafficLevel || "low";
                    return (
                      <button
                        key={key}
                        onClick={() => entry && setDetailOpen(entry.id)}
                        className={`h-8 rounded border transition-all hover:scale-110 ${TRAFFIC_COLORS[level]} ${!entry ? "opacity-20" : "cursor-pointer"}`}
                        title={entry ? `${day} ${slot}: ${entry.trafficLevel}${entry.commentQuote ? `\n"${entry.commentQuote}"` : ""}` : `${day} ${slot}: No data`}
                      />
                    );
                  })}
                </>
              ))}
            </div>
          </div>
        </div>

        {/* Detail Dialog */}
        <Dialog open={!!detailOpen} onOpenChange={(o) => !o && setDetailOpen(null)}>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="font-heading neon-text-cyan text-sm">Time Slot Details</DialogTitle>
            </DialogHeader>
            {detailOpen && (() => {
              const entry = entries?.find(e => e.id === detailOpen);
              if (!entry) return null;
              return (
                <div className="space-y-3 mt-4">
                  <div className="flex gap-2">
                    <span className="px-2 py-1 rounded text-xs bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan">{entry.dayOfWeek}</span>
                    <span className="px-2 py-1 rounded text-xs bg-neon-pink/10 border border-neon-pink/30 text-neon-pink">{entry.timeSlot}</span>
                    <span className={`px-2 py-1 rounded text-xs ${TRAFFIC_COLORS[entry.trafficLevel || "low"].split(" ")[0]} border`}>{entry.trafficLevel}</span>
                  </div>
                  {entry.notes && <p className="text-xs text-muted-foreground">{entry.notes}</p>}
                  {entry.sourceUrl && (
                    <a href={entry.sourceUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-neon-cyan hover:underline">
                      {entry.sourceType === "instagram" ? <Instagram className="w-3 h-3" /> : <MapPin className="w-3 h-3" />} Source: {entry.sourceUrl}
                    </a>
                  )}
                  {entry.commentQuote && <blockquote className="pl-3 border-l-2 border-neon-pink/30 text-xs italic text-muted-foreground">"{entry.commentQuote}"</blockquote>}
                  <Button variant="destructive" size="sm" onClick={() => { deleteMutation.mutate({ id: entry.id }); setDetailOpen(null); }} className="mt-2">Delete</Button>
                </div>
              );
            })()}
          </DialogContent>
        </Dialog>

        {(!entries || entries.length === 0) && (
          <div className="text-center py-8"><p className="text-muted-foreground text-sm">No peak hours data yet</p><p className="text-xs text-muted-foreground/60 mt-1">Click "Add Time Slot" to start mapping traffic patterns</p></div>
        )}
      </div>
    </div>
  );
}
