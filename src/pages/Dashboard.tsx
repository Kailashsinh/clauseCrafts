import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Feather,
  Plus,
  Globe,
  ArrowRight,
  Loader2,
  Crown,
  Trash2,
  LogOut,
  FolderOpen,
  FileText,
  Scan,
  Shield,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { LegalDisclaimer } from '@/components/document/LegalDisclaimer';
import { AddProjectWizard } from '@/components/project/AddProjectWizard';
import { PRODUCT_TYPES } from '@/data/productTypes';

interface Domain {
  id: string;
  domain_name: string;
  project_name?: string | null;
  product_type?: string | null;
  category?: string | null;
  compliance_score?: number | null;
  risk_level?: string | null;
  last_scan_date?: string | null;
  created_at: string;
}

const PLAN_LABELS: Record<string, string> = {
  basic: 'Basic (Free)',
  premium: 'Premium',
  pro: 'Premium Pro',
};

const PLAN_COLORS: Record<string, string> = {
  basic: 'bg-muted text-muted-foreground',
  premium: 'bg-primary/10 text-primary',
  pro: 'bg-accent/10 text-accent-foreground',
};

const PLAN_DOMAIN_LIMITS: Record<string, number> = {
  basic: 1,
  premium: 10,
  pro: Infinity,
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();
  const [domains, setDomains] = useState<Domain[]>([]);
  const [policiesCount, setPoliciesCount] = useState(0);
  const [lastScanDate, setLastScanDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [addProjectOpen, setAddProjectOpen] = useState(false);

  const fetchDomains = useCallback(async () => {
    if (!user) return;
    const { data, error } = await (supabase
      .from('domains') as any)
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setDomains(data as Domain[]);
    }
    setLoading(false);
  }, [user]);

  const fetchStats = useCallback(async () => {
    if (!user || domains.length === 0) {
      setPoliciesCount(0);
      setLastScanDate(null);
      return;
    }
    const domainIds = domains.map((d) => d.id);
    const [policiesRes, scansRes] = await Promise.all([
      (supabase.from('policies') as any).select('*', { count: 'exact', head: true }).in('domain_id', domainIds),
      (supabase.from('scans') as any).select('scan_date').in('domain_id', domainIds).order('scan_date', { ascending: false }).limit(1),
    ]);
    setPoliciesCount((policiesRes as { count?: number })?.count ?? 0);
    const scanData = (scansRes as { data?: { scan_date: string }[] })?.data;
    setLastScanDate(scanData?.[0]?.scan_date ?? null);
  }, [user, domains]);

  useEffect(() => {
    fetchDomains();
  }, [fetchDomains]);

  useEffect(() => {
    if (domains.length > 0) fetchStats();
    else { setPoliciesCount(0); setLastScanDate(null); }
  }, [domains, fetchStats]);

  const handleDeleteDomain = async (domainId: string, domainName: string) => {
    const { error } = await (supabase.from('domains') as any).delete().eq('id', domainId);

    if (error) {
      toast({
        title: 'Error',
        description: 'Could not delete domain.',
        variant: 'destructive',
      });
    } else {
      toast({ title: 'Domain Removed', description: `${domainName} has been removed.` });
      fetchDomains();
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const plan = profile?.plan || 'basic';

  return (
    <div className="min-h-screen gradient-bg-hero">
      {/* Top Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => navigate('/')}
            >
              <div className="w-10 h-10 rounded-xl gradient-bg-primary flex items-center justify-center">
                <Feather className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-xl">ClauseCraft</span>
            </div>

            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => navigate('/pricing')}>
                <Crown className="w-4 h-4 mr-1" />
                Pricing
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-1" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-4xl">
          {/* Welcome Header */}
          <div className="mb-10 opacity-0 animate-fade-in">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-2">
              Welcome back{profile?.email ? `, ${profile.email.split('@')[0]}` : ''}!
            </h1>
            <div className="flex items-center gap-3 mt-3">
              <Badge className={PLAN_COLORS[plan]}>
                {PLAN_LABELS[plan]}
              </Badge>
              {plan === 'basic' && (
                <Button
                  variant="link"
                  size="sm"
                  className="text-primary p-0 h-auto"
                  onClick={() => navigate('/pricing')}
                >
                  Upgrade Plan →
                </Button>
              )}
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 opacity-0 animate-fade-in stagger-1">
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <FolderOpen className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{domains.length}</p>
                  <p className="text-sm text-muted-foreground">Total Projects</p>
                </div>
              </div>
            </div>
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{policiesCount}</p>
                  <p className="text-sm text-muted-foreground">Policies Generated</p>
                </div>
              </div>
            </div>
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Scan className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {lastScanDate ? new Date(lastScanDate).toLocaleDateString() : '—'}
                  </p>
                  <p className="text-sm text-muted-foreground">Last Scan</p>
                </div>
              </div>
            </div>
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-lg font-bold text-foreground">{PLAN_LABELS[plan]}</p>
                  <p className="text-sm text-muted-foreground">Current Plan</p>
                </div>
              </div>
            </div>
          </div>

          {/* Premium Features Banner */}
          {(plan === 'premium' || plan === 'pro') && (
            <div className="glass-card rounded-2xl p-6 mb-8 border-l-4 border-primary opacity-0 animate-fade-in stagger-1">
              <div className="flex items-center gap-3">
                <Crown className="w-6 h-6 text-primary" />
                <div>
                  <h3 className="font-display font-semibold text-foreground">
                    Automatic Monitoring Active
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Your domains are being monitored for policy mismatches. You'll be notified of any changes.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Projects Section */}
          <div className="glass-card rounded-2xl p-8 opacity-0 animate-fade-in stagger-2">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-display text-xl font-semibold text-foreground">
                  Your Projects
                </h2>
                <p className="text-sm text-muted-foreground">
                  {domains.length} of {PLAN_DOMAIN_LIMITS[plan] === Infinity ? '∞' : PLAN_DOMAIN_LIMITS[plan]} projects used
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="hero"
                  size="default"
                  onClick={() => setAddProjectOpen(true)}
                  disabled={domains.length >= PLAN_DOMAIN_LIMITS[plan]}
                >
                  <Plus className="w-4 h-4" />
                  Add New Project
                </Button>
              </div>
            </div>

            <AddProjectWizard
              open={addProjectOpen}
              onOpenChange={setAddProjectOpen}
              onSuccess={fetchDomains}
            />

            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : domains.length === 0 ? (
              <div className="text-center py-16">
                <Globe className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                  No Projects Yet
                </h3>
                <p className="text-muted-foreground mb-6">
                  Add your first project to start generating legal documents.
                </p>
                <Button variant="hero" onClick={() => setAddProjectOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Project
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {domains.map((domain) => (
                  <div
                    key={domain.id}
                    className="group flex items-center justify-between p-5 rounded-xl border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all cursor-pointer"
                    onClick={() => navigate(`/domain/${domain.id}`)}
                  >
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <Globe className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-foreground truncate">
                          {domain.project_name || domain.domain_name}
                        </h3>
                        <div className="flex flex-wrap gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs">
                            {PRODUCT_TYPES.find((p) => p.id === domain.product_type)?.name ?? domain.product_type ?? 'Website'}
                          </Badge>
                          {domain.category && (
                            <Badge variant="outline" className="text-xs">{domain.category}</Badge>
                          )}
                          {domain.last_scan_date && (
                            <span className="text-xs text-muted-foreground">
                              Last scan: {new Date(domain.last_scan_date).toLocaleDateString()}
                            </span>
                          )}
                          {domain.compliance_score != null && (
                            <Badge className="text-xs">Score: {domain.compliance_score}</Badge>
                          )}
                          {domain.risk_level && (
                            <Badge className={`text-xs ${domain.risk_level === 'low' ? 'bg-primary/10 text-primary' : domain.risk_level === 'medium' ? 'bg-accent/10 text-accent-foreground' : 'bg-destructive/10 text-destructive'}`}>
                              {domain.risk_level}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Added {new Date(domain.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/domain/${domain.id}`);
                        }}
                      >
                        <FolderOpen className="w-4 h-4 mr-1" />
                        Open Project
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteDomain(domain.id, domain.project_name || domain.domain_name);
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                      <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Access */}
          <div className="mt-8 grid sm:grid-cols-2 gap-4 opacity-0 animate-fade-in stagger-3">
            <div
              className="glass-card rounded-2xl p-6 cursor-pointer hover-lift"
              onClick={() => navigate('/select')}
            >
              <h3 className="font-display font-semibold text-foreground mb-1">
                Quick Generate (Guest)
              </h3>
              <p className="text-sm text-muted-foreground">
                Generate a document without saving to your account.
              </p>
            </div>

            <div
              className="glass-card rounded-2xl p-6 cursor-pointer hover-lift"
              onClick={() => navigate('/pricing')}
            >
              <h3 className="font-display font-semibold text-foreground mb-1">
                View Plans
              </h3>
              <p className="text-sm text-muted-foreground">
                Upgrade your plan for more features and domains.
              </p>
            </div>
          </div>

          <div className="mt-8">
            <LegalDisclaimer variant="inline" />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
