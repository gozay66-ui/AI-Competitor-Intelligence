import { trpc } from "@/lib/trpc";
import { useCompetitor } from "@/contexts/CompetitorContext";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Users, Calendar, Music, Clock, TrendingUp, Brain, Plus, Instagram, MapPin, Edit
} from "lucide-react";
import { useLocation } from "wouter";

function AddCompetitorDialog({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");
  const [gmapsUrl, setGmapsUrl] = useState("");
  const [gmapsPlaceName, setGmapsPlaceName] = useState("");
  const [description, setDescription] = useState("");
  const createMutation = trpc.competitors.create.useMutation({
    onSuccess: () => {
      toast.success("Competitor added successfully");
      setOpen(false);
      setName(""); setInstagramUrl(""); setInstagramHandle("");
      setGmapsUrl(""); setGmapsPlaceName(""); setDescription("");
      onCreated();
    },
    onError: () => toast.error("Failed to add competitor"),
  });

  const extractHandle = (url: string) => {
    const match = url.match(/instagram\.com\/(?:@)?([\w.]+)/);
    if (match) setInstagramHandle(match[1]);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="cyber-btn gap-2 font-body">
          <Plus className="w-4 h-4" /> Add Competitor
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border">
        <DialogHeader>
          <DialogTitle className="font-heading neon-text-cyan">Add Competitor</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          <div>
            <Label className="text-xs tracking-wide">Competitor Name *</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Club Neon Jakarta" className="mt-1 bg-input border-border" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs tracking-wide flex items-center gap-1"><Instagram className="w-3 h-3" /> Instagram URL</Label>
              <Input value={instagramUrl} onChange={(e) => { setInstagramUrl(e.target.value); extractHandle(e.target.value); }} placeholder="https://instagram.com/..." className="mt-1 bg-input border-border" />
            </div>
            <div>
              <Label className="text-xs tracking-wide">Handle</Label>
              <Input value={instagramHandle} onChange={(e) => setInstagramHandle(e.target.value)} placeholder="@username" className="mt-1 bg-input border-border" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs tracking-wide flex items-center gap-1"><MapPin className="w-3 h-3" /> Google Maps URL</Label>
              <Input value={gmapsUrl} onChange={(e) => setGmapsUrl(e.target.value)} placeholder="https://maps.google.com/..." className="mt-1 bg-input border-border" />
            </div>
            <div>
              <Label className="text-xs tracking-wide">Place Name</Label>
              <Input value={gmapsPlaceName} onChange={(e) => setGmapsPlaceName(e.target.value)} placeholder="Venue name on Maps" className="mt-1 bg-input border-border" />
            </div>
          </div>
          <div>
            <Label className="text-xs tracking-wide">Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description..." className="mt-1 bg-input border-border min-h-[60px]" />
          </div>
          <Button onClick={() => createMutation.mutate({ name, instagramUrl: instagramUrl || undefined, instagramHandle: instagramHandle || undefined, gmapsUrl: gmapsUrl || undefined, gmapsPlaceName: gmapsPlaceName || undefined, description: description || undefined })} disabled={!name || createMutation.isPending} className="w-full cyber-btn">
            {createMutation.isPending ? "Adding..." : "Add Competitor"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Dashboard() {
  const { selectedCompetitor } = useCompetitor();
  const [, setLocation] = useLocation();
  const { data: competitors, refetch } = trpc.competitors.list.useQuery(undefined);
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editInstaUrl, setEditInstaUrl] = useState("");
  const [editInstaHandle, setEditInstaHandle] = useState("");
  const [editGmapsUrl, setEditGmapsUrl] = useState("");
  const [editGmapsName, setEditGmapsName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const updateMutation = trpc.competitors.update.useMutation({
    onSuccess: () => { toast.success("Competitor updated"); refetch(); setEditOpen(false); },
    onError: () => toast.error("Failed to update"),
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between p-5 border-b border-border">
        <div>
          <h2 className="font-heading text-xl neon-text-pink tracking-wide">
            {selectedCompetitor ? selectedCompetitor.name : "Competitor Dashboard"}
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            {selectedCompetitor ? "Research & Analysis" : "Select or add a competitor to begin"}
          </p>
        </div>
        <AddCompetitorDialog onCreated={() => refetch()} />
      </header>

      <div className="p-6">
        {!selectedCompetitor ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="w-20 h-20 rounded-full border-2 border-dashed border-border flex items-center justify-center mb-6">
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-heading text-lg text-foreground mb-2">No Competitor Selected</h3>
            <p className="text-sm text-muted-foreground max-w-md mb-6">
              Add a competitor profile with their Instagram and Google Maps links to start collecting intelligence data.
            </p>
            <AddCompetitorDialog onCreated={() => refetch()} />
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { path: "/target-market", label: "Target Market", icon: Users, color: "neon-text-pink" },
              { path: "/event-types", label: "Event Types", icon: Calendar, color: "neon-text-cyan" },
              { path: "/artist-lineup", label: "Artist Lineup", icon: Music, color: "neon-text-pink" },
              { path: "/peak-hours", label: "Peak Hours", icon: Clock, color: "neon-text-cyan" },
              { path: "/top-sales", label: "Top Sales", icon: TrendingUp, color: "neon-text-pink" },
            ].map((item) => (
              <button key={item.path} onClick={() => setLocation(item.path)} className="cyber-card hud-corner p-5 rounded-lg text-left transition-all hover:border-primary/40 group">
                <item.icon className={`w-6 h-6 ${item.color} mb-3 group-hover:scale-110 transition-transform`} />
                <p className="font-heading text-xs tracking-wider text-foreground">{item.label}</p>
                <p className="text-[10px] text-muted-foreground mt-1">Click to manage data</p>
              </button>
            ))}

            {/* AI Intelligence Card */}
            <button onClick={() => setLocation("/intelligence")} className="cyber-card p-5 rounded-lg text-left transition-all hover:border-primary/40 group md:col-span-3 lg:col-span-5 border-neon-purple/30">
              <div className="flex items-center gap-3">
                <Brain className="w-6 h-6 neon-text-cyan group-hover:scale-110 transition-transform" />
                <div>
                  <p className="font-heading text-xs tracking-wider text-foreground">AI Intelligence Summary</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Generate strategic insights from all research data</p>
                </div>
              </div>
            </button>

            {/* Competitor Info */}
            <div className="cyber-card hud-corner p-5 rounded-lg md:col-span-3 lg:col-span-5 border-neon-cyan/20">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-heading text-sm neon-text-cyan tracking-wide">Competitor Profile</h3>
                <button onClick={() => { const c = competitors?.find(x => x.id === selectedCompetitor.id); if (c) { setEditId(c.id); setEditName(c.name); setEditInstaUrl(c.instagramUrl || ""); setEditInstaHandle(c.instagramHandle || ""); setEditGmapsUrl(c.gmapsUrl || ""); setEditGmapsName(c.gmapsPlaceName || ""); setEditDesc(c.description || ""); setEditOpen(true); } }} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                  <Edit className="w-3 h-3" /> Edit
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {selectedCompetitor.instagramUrl && (
                  <div>
                    <p className="text-muted-foreground mb-1">Instagram</p>
                    <a href={selectedCompetitor.instagramUrl} target="_blank" rel="noopener" className="text-neon-pink hover:underline truncate block">@{selectedCompetitor.instagramHandle || "profile"}</a>
                  </div>
                )}
                {selectedCompetitor.gmapsUrl && (
                  <div>
                    <p className="text-muted-foreground mb-1">Google Maps</p>
                    <a href={selectedCompetitor.gmapsUrl} target="_blank" rel="noopener" className="text-neon-cyan hover:underline truncate block">{selectedCompetitor.gmapsPlaceName || "Place"}</a>
                  </div>
                )}
                {selectedCompetitor.description && (
                  <div className="md:col-span-2">
                    <p className="text-muted-foreground mb-1">Description</p>
                    <p className="text-foreground/80">{selectedCompetitor.description}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader><DialogTitle className="font-heading neon-text-cyan">Edit Competitor</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div><Label className="text-xs tracking-wide">Competitor Name *</Label><Input value={editName} onChange={(e) => setEditName(e.target.value)} className="mt-1 bg-input border-border" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs tracking-wide">Instagram URL</Label><Input value={editInstaUrl} onChange={(e) => setEditInstaUrl(e.target.value)} className="mt-1 bg-input border-border" /></div>
              <div><Label className="text-xs tracking-wide">Handle</Label><Input value={editInstaHandle} onChange={(e) => setEditInstaHandle(e.target.value)} className="mt-1 bg-input border-border" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs tracking-wide">Google Maps URL</Label><Input value={editGmapsUrl} onChange={(e) => setEditGmapsUrl(e.target.value)} className="mt-1 bg-input border-border" /></div>
              <div><Label className="text-xs tracking-wide">Place Name</Label><Input value={editGmapsName} onChange={(e) => setEditGmapsName(e.target.value)} className="mt-1 bg-input border-border" /></div>
            </div>
            <div><Label className="text-xs tracking-wide">Description</Label><Textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="mt-1 bg-input border-border min-h-[60px]" /></div>
            <Button onClick={() => { if (editId && editName) updateMutation.mutate({ id: editId, name: editName, instagramUrl: editInstaUrl || undefined, instagramHandle: editInstaHandle || undefined, gmapsUrl: editGmapsUrl || undefined, gmapsPlaceName: editGmapsName || undefined, description: editDesc || undefined }); }} disabled={!editName || updateMutation.isPending} className="w-full cyber-btn">
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
