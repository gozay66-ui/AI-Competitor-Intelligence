import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

type Competitor = {
  id: number;
  name: string;
  instagramUrl?: string | null;
  instagramHandle?: string | null;
  gmapsUrl?: string | null;
  gmapsPlaceName?: string | null;
  description?: string | null;
};

type CompetitorContextType = {
  selectedCompetitor: Competitor | null;
  setSelectedCompetitor: (c: Competitor | null) => void;
};

const CompetitorContext = createContext<CompetitorContextType>({
  selectedCompetitor: null,
  setSelectedCompetitor: () => {},
});

export function CompetitorProvider({ children }: { children: ReactNode }) {
  const [selectedCompetitor, setSelectedCompetitor] = useState<Competitor | null>(null);

  const handleSetCompetitor = useCallback((c: Competitor | null) => {
    setSelectedCompetitor(c);
  }, []);

  return (
    <CompetitorContext.Provider value={{ selectedCompetitor, setSelectedCompetitor: handleSetCompetitor }}>
      {children}
    </CompetitorContext.Provider>
  );
}

export function useCompetitor() {
  return useContext(CompetitorContext);
}

export type { Competitor };
