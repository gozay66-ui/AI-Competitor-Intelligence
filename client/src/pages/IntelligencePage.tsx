import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { useCompetitor } from "@/contexts/CompetitorContext";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { ArrowLeft, Brain, Sparkles, Loader2, Target, Zap, Star, Clock, TrendingUp, Lightbulb } from "lucide-react";
import { Streamdown } from "streamdown";

export default function IntelligencePage() {
  const { isAuthenticated } = useAuth();
  const { selectedCompetitor } = useCompetitor();
  const [, setLocation] = useLocation();
  const [summary, setSummary] = useState<string | null>(null);
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);

  const generateMutation = trpc.intelligence.generate.useMutation({
    onSuccess: (data) => {
      setSummary(typeof data.summary === 'string' ? data.summary : 'Summary generated');
      setGeneratedAt(data.generatedAt);
      toast.success("Intelligence summary generated");
    },
    onError: (err) => toast.error(err.message || "Failed to generate summary"),
  });

  if (!isAuthenticated) return <div className="min-h-screen flex items-center justify-center"><Button onClick={() => startLogin()} className="cyber-btn">Sign In</Button></div>;
  if (!selectedCompetitor) return <div className="min-h-screen flex flex-col items-center justify-center"><p className="text-muted-foreground mb-4">No competitor selected</p><Button onClick={() => setLocation("/")} className="cyber-btn">Back</Button></div>;

  const sectionIcons: Record<string, typeof Target> = {
    "Executive Summary": Target,
    "Target Market": Target,
    "Winning Event": Zap,
    "Artist Booking": Star,
    "Optimal Scheduling": Clock,
    "Revenue": TrendingUp,
    "Strategic Recommendations": Lightbulb,
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center gap-4 p-5 border-b border-border">
        <button onClick={() => setLocation("/")} className="text-muted-foreground hover:text-foreground"><ArrowLeft className="w-5 h-5" /></button>
        <div>
          <h2 className="font-heading text-lg neon-text-cyan tracking-wide">AI Intelligence Summary</h2>
          <p className="text-xs text-muted-foreground">{selectedCompetitor.name} - Strategic Analysis</p>
        </div>
      </header>

      <div className="p-6 max-w-4xl mx-auto">
        {/* Info Panel */}
        <div className="cyber-card hud-corner p-5 rounded-lg mb-6 border-neon-purple/30">
          <div className="flex items-center gap-3 mb-3">
            <Brain className="w-5 h-5 neon-text-cyan" />
            <div>
              <h3 className="font-heading text-sm text-foreground">AI-Powered Competitive Intelligence</h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">Analyzes all 5 research categories collectively to generate strategic insights</p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-4 text-center">
            {["Target Market", "Event Types", "Artist Lineup", "Peak Hours", "Top Sales"].map((cat) => (
              <div key={cat} className="p-2 rounded bg-card border border-border/50">
                <p className="text-[10px] font-heading text-muted-foreground tracking-wider">{cat}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        {!summary && !generateMutation.isPending && (
          <div className="text-center py-12">
            <div className="w-16 h-16 rounded-full border-2 border-dashed border-neon-cyan/40 flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-6 h-6 neon-text-cyan" />
            </div>
            <p className="text-sm text-muted-foreground mb-6">Generate a comprehensive strategic analysis from all collected research data</p>
            <Button
              onClick={() => generateMutation.mutate({ competitorId: selectedCompetitor.id })}
              className="cyber-btn gap-2 px-8"
            >
              <Brain className="w-4 h-4" /> Generate Intelligence Report
            </Button>
          </div>
        )}

        {/* Loading */}
        {generateMutation.isPending && (
          <div className="text-center py-16">
            <Loader2 className="w-8 h-8 neon-text-pink animate-spin mx-auto mb-4" />
            <p className="font-heading text-sm neon-text-pink tracking-wide animate-pulse">ANALYZING DATA...</p>
            <p className="text-xs text-muted-foreground mt-2">Processing all research categories</p>
          </div>
        )}

        {/* Summary */}
        {summary && (
          <div className="space-y-6">
            {/* Full markdown rendering */}
            <div className="cyber-card hud-corner p-6 rounded-lg border-neon-cyan/20">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading text-sm neon-text-cyan tracking-wide">Strategic Intelligence Report</h3>
                {generatedAt && <span className="text-[10px] text-muted-foreground">Generated: {new Date(generatedAt).toLocaleString()}</span>}
              </div>
              <div className="prose prose-invert max-w-none text-sm text-foreground/90">
                <Streamdown>{summary}</Streamdown>
              </div>
              <div className="mt-6 pt-4 border-t border-border/50 flex gap-3">
                <Button
                  onClick={() => generateMutation.mutate({ competitorId: selectedCompetitor.id })}
                  className="cyber-btn text-xs gap-2"
                  disabled={generateMutation.isPending}
                >
                  <Sparkles className="w-3 h-3" /> Regenerate
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs border-border text-muted-foreground"
                  onClick={() => {
                    navigator.clipboard.writeText(summary);
                    toast.success("Copied to clipboard");
                  }}
                >
                  Copy Report
                </Button>
              </div>
            </div>

            {/* Parsed Section Highlights */}
            {summary && (
              <div className="space-y-4">
                {parseSections(summary).map((section, idx) => {
                  const Icon = sectionIcons[section.title] || Brain;
                  return (
                    <div key={idx} className="cyber-card p-4 rounded-lg border border-border/50">
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className="w-4 h-4 neon-text-pink" />
                        <h4 className="font-heading text-xs tracking-wider text-foreground">{section.title}</h4>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{section.content}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function parseSections(text: string): { title: string; content: string }[] {
  const sections: { title: string; content: string }[] = [];
  const lines = text.split("\n");
  let currentTitle = "";
  let currentContent: string[] = [];

  for (const line of lines) {
    if (line.startsWith("## ")) {
      if (currentTitle) {
        sections.push({ title: currentTitle, content: currentContent.join(" ").trim() });
      }
      currentTitle = line.replace("## ", "").trim();
      currentContent = [];
    } else if (line.startsWith("# ")) {
      // Skip top-level h1
      continue;
    } else if (currentTitle) {
      const cleaned = line.replace(/^\*|\-|#|\`/g, "").trim();
      if (cleaned) currentContent.push(cleaned);
    }
  }
  if (currentTitle) {
    sections.push({ title: currentTitle, content: currentContent.join(" ").trim() });
  }
  return sections;
}
