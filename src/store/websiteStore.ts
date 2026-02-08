import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Answer } from '@/types/questions';
import { GeneratedClause } from '@/types/document';
import { FeatureSnapshot, DetectedService } from '@/types/scan';

export interface ScanSnapshot {
  id: string;
  scanDate: Date;
  url: string;
  detectedFeatures: FeatureSnapshot;
  thirdPartyDomains: string[];
  services: DetectedService[];
}

export interface WebsiteProject {
  domain: string;
  displayUrl: string;
  policyType?: string;
  answers: Answer[];
  clauses: GeneratedClause[];
  markdown: string;
  scanSnapshots: ScanSnapshot[];
  lastUpdated: Date;
}

interface WebsiteStore {
  projects: Record<string, WebsiteProject>;
  currentDomain: string | null;
  
  // Actions
  setCurrentDomain: (domain: string | null) => void;
  getProject: (domain: string) => WebsiteProject | undefined;
  saveProject: (domain: string, displayUrl: string, data: Partial<WebsiteProject>) => void;
  addScanSnapshot: (domain: string, snapshot: ScanSnapshot) => void;
  getScanHistory: (domain: string) => ScanSnapshot[];
  getRecentWebsites: () => { domain: string; displayUrl: string; lastUpdated: Date }[];
  deleteProject: (domain: string) => void;
}

const normalizeDomain = (url: string): string => {
  try {
    const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`);
    return urlObj.hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return url.toLowerCase().replace(/^www\./, '');
  }
};

export const useWebsiteStore = create<WebsiteStore>()(
  persist(
    (set, get) => ({
      projects: {},
      currentDomain: null,

      setCurrentDomain: (domain) => set({ currentDomain: domain }),

      getProject: (domain) => {
        const normalized = normalizeDomain(domain);
        return get().projects[normalized];
      },

      saveProject: (domain, displayUrl, data) => {
        const normalized = normalizeDomain(domain);
        set((state) => ({
          projects: {
            ...state.projects,
            [normalized]: {
              ...state.projects[normalized],
              domain: normalized,
              displayUrl,
              policyType: data.policyType ?? state.projects[normalized]?.policyType,
              answers: data.answers ?? state.projects[normalized]?.answers ?? [],
              clauses: data.clauses ?? state.projects[normalized]?.clauses ?? [],
              markdown: data.markdown ?? state.projects[normalized]?.markdown ?? '',
              scanSnapshots: data.scanSnapshots ?? state.projects[normalized]?.scanSnapshots ?? [],
              lastUpdated: new Date(),
            },
          },
          currentDomain: normalized,
        }));
      },

      addScanSnapshot: (domain, snapshot) => {
        const normalized = normalizeDomain(domain);
        set((state) => {
          const project = state.projects[normalized];
          if (!project) return state;
          
          return {
            projects: {
              ...state.projects,
              [normalized]: {
                ...project,
                scanSnapshots: [snapshot, ...project.scanSnapshots].slice(0, 20), // Keep last 20
                lastUpdated: new Date(),
              },
            },
          };
        });
      },

      getScanHistory: (domain) => {
        const normalized = normalizeDomain(domain);
        return get().projects[normalized]?.scanSnapshots ?? [];
      },

      getRecentWebsites: () => {
        const projects = get().projects;
        return Object.values(projects)
          .map((p) => ({
            domain: p.domain,
            displayUrl: p.displayUrl,
            lastUpdated: new Date(p.lastUpdated),
          }))
          .sort((a, b) => b.lastUpdated.getTime() - a.lastUpdated.getTime())
          .slice(0, 10);
      },

      deleteProject: (domain) => {
        const normalized = normalizeDomain(domain);
        set((state) => {
          const { [normalized]: _, ...rest } = state.projects;
          return {
            projects: rest,
            currentDomain: state.currentDomain === normalized ? null : state.currentDomain,
          };
        });
      },
    }),
    {
      name: 'clausecraft-websites',
      partialize: (state) => ({ projects: state.projects }),
    }
  )
);

export { normalizeDomain };
