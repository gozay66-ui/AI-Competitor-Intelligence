import { useAuth } from "@/_core/hooks/useAuth";
import { useCompetitor } from "@/contexts/CompetitorContext";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useState } from "react";
import { useLocation } from "wouter";
import {
  Users, Calendar, Music, Clock, TrendingUp, Brain,
  Plus, LogOut, Instagram, MapPin, Menu, X, Pencil, Trash2,
  PanelLeft
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

type Competitor = {
  id: number;
  name: string;
  instagramUrl: string | null;
  instagramHandle: string | null;
  gmapsUrl: string | null;
  gmapsPlaceName: string | null;
  description: string | null;
};

const navItems = [
  { path: "/", label: "Overview", icon: Users },
  { path: "/target-market", label: "Target Market", icon: Users },
  { path: "/event-types", label: "Event Types", icon: Calendar },
  { path: "/artist-lineup", label: "Artist Lineup", icon: Music },
  { path: "/peak-hours", label: "Peak Hours", icon: Clock },
  { path: "/top-sales", label: "Top Sales", icon: TrendingUp },
  { path: "/intelligence", label: "AI Intelligence", icon: Brain },
];

export default function ResearchLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const { selectedCompetitor, setSelectedCompetitor } = useCompetitor();
  const [location, setLocation] = useLocation();
  const { data: competitors, refetch } = trpc.competitors.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editCompetitor, setEditCompetitor] = useState<Competitor | null>(null);
  const [editName, setEditName] = useState("");
  const [editInstaUrl, setEditInstaUrl] = useState("");
  const [editInstaHandle, setEditInstaHandle] = useState("");
  const [editGmapsUrl, setEditGmapsUrl] = useState("");
  const [editGmapsName, setEditGmapsName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const deleteMutation = trpc.competitors.delete.useMutation({
    onSuccess: () => { refetch(); toast.success("Deleted"); },
    onError: () => toast.error("Failed to delete"),
  });

  const updateMutation = trpc.competitors.update.useMutation({
    onSuccess: () => { toast.success("Updated"); refetch(); setEditOpen(false); },
    onError: () => toast.error("Failed to update"),
  });

  const createMutation = trpc.competitors.create.useMutation({
    onSuccess: () => { toast.success("Competitor added"); refetch(); },
    onError: () => toast.error("Failed to add"),
  });

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><p className="font-heading neon-text-cyan animate-pulse">LOADING...</p></div>;
  }
  const DEV_MODE = true;
  if (!isAuthenticated && !DEV_MODE) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="font-heading text-4xl font-bold neon-text-cyan mb-2">NEON<span className="neon-text-pink">INTEL</span></h1>
          <Button onClick={() => startLogin()} className="cyber-btn gap-2 text-base px-8 py-6 mt-4"><LogOut className="w-5 h-5" /> Sign In</Button>
        </div>
      </div>
    );
  }

  const compList: Competitor[] = competitors ? competitors.map(c => ({
    id: c.id, name: c.name, instagramUrl: c.instagramUrl,
    instagramHandle: c.instagramHandle, gmapsUrl: c.gmapsUrl,
    gmapsPlaceName: c.gmapsPlaceName, description: c.description,
  })) : [];

  const activeItem = navItems.find(n => n.path === location);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Mobile hamburger */}
      <button onClick={() => setSidebarOpen(!sidebarOpen)} className="fixed top-4 left-4 z-50 lg:hidden bg-card border border-border rounded p-2">
        {sidebarOpen ? <X className="w-5 h-5 text-foreground" /> : <Menu className="w-5 h-5 text-foreground" />}
      </button>

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-background border-r border-border transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-200 flex flex-col`}>
        {/* Logo */}
        <div className="p-4 border-b border-border">
          <h1 className="font-heading text-lg font-bold tracking-tight">
            <span className="neon-text-cyan">NEON</span><span className="neon-text-pink">INTEL</span>
          </h1>
          <p className="text-[10px] text-muted-foreground font-body tracking-wider mt-0.5">Competitor Intelligence</p>
        </div>

        {/* Active Competitor */}
        <div className="p-4 border-b border-border">
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 font-heading">Active Competitor</p>
          {selectedCompetitor ? (
            <div className="hud-corner p-3 rounded border border-border bg-card">
              <p className="text-sm font-semibold text-foreground truncate">{selectedCompetitor.name}</p>
              {selectedCompetitor.instagramHandle && <p className="text-xs text-neon-pink mt-1">@{selectedCompetitor.instagramHandle}</p>}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground italic">No competitor selected</p>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => { setLocation(item.path); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-all duration-200 font-body ${
                location === item.path
                  ? "bg-primary/15 text-primary border border-primary/30"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50 border border-transparent"
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span className="tracking-wide">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Competitor List */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-heading">Saved Competitors</p>
            <AddCompetitorBtn onCreated={() => refetch()} />
          </div>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {compList.map((c) => (
              <div key={c.id} className="flex items-center gap-1">
                <button
                  onClick={() => { setSelectedCompetitor(c); setSidebarOpen(false); }}
                  className={`flex-1 text-left px-3 py-2 rounded text-xs transition-all border truncate ${
                    selectedCompetitor?.id === c.id
                      ? "bg-neon-cyan/10 border-neon-cyan/40 text-foreground"
                      : "border-transparent hover:bg-accent/30 text-muted-foreground"
                  }`}
                >
                  {c.name}
                </button>
                <button onClick={() => { setSelectedCompetitor(c); setEditCompetitor(c); setEditName(c.name); setEditInstaUrl(c.instagramUrl || ""); setEditInstaHandle(c.instagramHandle || ""); setEditGmapsUrl(c.gmapsUrl || ""); setEditGmapsName(c.gmapsPlaceName || ""); setEditDesc(c.description || ""); setEditOpen(true); }} className="p-1 rounded hover:bg-accent/30 text-muted-foreground hover:text-foreground" title="Edit"><Pencil className="w-3 h-3" /></button>
                <button onClick={() => { if (window.confirm(`Delete "${c.name}"?`)) deleteMutation.mutate({ id: c.id }); }} className="p-1 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive" title="Delete"><Trash2 className="w-3 h-3" /></button>
              </div>
            ))}
          </div>
        </div>

        {/* User */}
        <div className="p-3 border-t border-border flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs text-foreground truncate">{user?.name || "User"}</p>
            <p className="text-[10px] text-muted-foreground truncate">{user?.email}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => logout()} className="text-muted-foreground hover:text-destructive">
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto lg:pl-0">
        {/* Mobile header */}
        {activeItem && (
          <div className="lg:hidden flex items-center gap-3 p-4 border-b border-border pt-12">
            <activeItem.icon className="w-5 h-5 neon-text-pink" />
            <h2 className="font-heading text-sm neon-text-pink tracking-wide">{activeItem.label}</h2>
          </div>
        )}
        {children}
      </main>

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
            <Button onClick={() => { if (editCompetitor && editName) updateMutation.mutate({ id: editCompetitor.id, name: editName, instagramUrl: editInstaUrl || undefined, instagramHandle: editInstaHandle || undefined, gmapsUrl: editGmapsUrl || undefined, gmapsPlaceName: editGmapsName || undefined, description: editDesc || undefined }); }} disabled={!editName || updateMutation.isPending} className="w-full cyber-btn">
              {updateMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AddCompetitorBtn({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");
  const [gmapsUrl, setGmapsUrl] = useState("");
  const [gmapsPlaceName, setGmapsPlaceName] = useState("");
  const [description, setDescription] = useState("");
  const createMutation = trpc.competitors.create.useMutation({
    onSuccess: () => { toast.success("Competitor added"); setOpen(false); onCreated(); },
    onError: () => toast.error("Failed to add"),
  });

  const extractHandle = (url: string) => {
    const match = url.match(/instagram\.com\/([a-zA-Z0-9_.]+)/);
    if (match) setInstagramHandle(match[1]);
  };

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)} className="cyber-btn text-[10px] px-2 py-1 h-5">
        <Plus className="w-3 h-3" />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader><DialogTitle className="font-heading neon-text-cyan">Add Competitor</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-4">
            <div><Label className="text-xs tracking-wide">Competitor Name *</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Club Neon Jakarta" className="mt-1 bg-input border-border" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs tracking-wide flex items-center gap-1"><Instagram className="w-3 h-3" /> Instagram URL</Label><Input value={instagramUrl} onChange={(e) => { setInstagramUrl(e.target.value); extractHandle(e.target.value); }} placeholder="https://instagram.com/..." className="mt-1 bg-input border-border" /></div>
              <div><Label className="text-xs tracking-wide">Handle</Label><Input value={instagramHandle} onChange={(e) => setInstagramHandle(e.target.value)} placeholder="@username" className="mt-1 bg-input border-border" /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="text-xs tracking-wide flex items-center gap-1"><MapPin className="w-3 h-3" /> Google Maps URL</Label><Input value={gmapsUrl} onChange={(e) => setGmapsUrl(e.target.value)} placeholder="https://maps.google.com/..." className="mt-1 bg-input border-border" /></div>
              <div><Label className="text-xs tracking-wide">Place Name</Label><Input value={gmapsPlaceName} onChange={(e) => setGmapsPlaceName(e.target.value)} placeholder="Venue name" className="mt-1 bg-input border-border" /></div>
            </div>
            <div><Label className="text-xs tracking-wide">Description</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description..." className="mt-1 bg-input border-border min-h-[60px]" /></div>
            <Button onClick={() => createMutation.mutate({ name, instagramUrl: instagramUrl || undefined, instagramHandle: instagramHandle || undefined, gmapsUrl: gmapsUrl || undefined, gmapsPlaceName: gmapsPlaceName || undefined, description: description || undefined })} disabled={!name || createMutation.isPending} className="w-full cyber-btn">
              {createMutation.isPending ? "Adding..." : "Add Competitor"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
