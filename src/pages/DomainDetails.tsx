import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ArrowLeft,
  Feather,
  Globe,
  FileText,
  Scan,
  Loader2,
  Download,
  RefreshCw,
  Clock,
  Crown,
  Trash2,
  Settings,
  History,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { LegalDisclaimer } from '@/components/document/LegalDisclaimer';
import { documentTypes } from '@/data/documentTypes';
import { POLICIES_BY_PRODUCT } from '@/data/productTypes';
import { Badge } from '@/components/ui/badge';

interface Domain {
  id: string;
  domain_name: string;
  project_name?: string | null;
  product_type?: string | null;
  category?: string | null;
  created_at: string;
}

interface Policy {
  id: string;
  policy_type: string;
  content_html: string;
  content_markdown: string | null;
  created_at: string;
}

interface ScanRecord {
  id: string;
  snapshot_json: Record<string, unknown>;
  scan_date: string;
}

const DomainDetails = () => {
  const { domainId } = useParams<{ domainId: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const [domain, setDomain] = useState<Domain | null>(null);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDocType, setSelectedDocType] = useState('');

  const plan = profile?.plan || 'basic';

  const fetchDomainData = useCallback(async () => {
    if (!domainId || !user) return;

    const [domainRes, policiesRes, scansRes] = await Promise.all([
      (supabase.from('domains') as any).select('*').eq('id', domainId).maybeSingle(),
      (supabase
        .from('policies') as any)
        .select('*')
        .eq('domain_id', domainId)
        .order('created_at', { ascending: false }),
      (supabase
        .from('scans') as any)
        .select('*')
        .eq('domain_id', domainId)
        .order('scan_date', { ascending: false }),
    ]);

    if (domainRes.data) setDomain(domainRes.data as Domain);
    if (policiesRes.data) setPolicies(policiesRes.data as Policy[]);
    if (scansRes.data) setScans(scansRes.data as ScanRecord[]);
    setLoading(false);
  }, [domainId, user]);

  useEffect(() => {
    fetchDomainData();
  }, [fetchDomainData]);

  const handleGeneratePolicy = () => {
    if (!selectedDocType) {
      toast({
        title: 'Select a Document Type',
        description: 'Please choose which document to generate.',
        variant: 'destructive',
      });
      return;
    }
    // Navigate to generate page with domain context
    navigate(`/generate/${selectedDocType}?domain=${domainId}`);
  };

  const handleDeletePolicy = async (policyId: string) => {
    const { error } = await (supabase.from('policies') as any).delete().eq('id', policyId);
    if (!error) {
      toast({ title: 'Policy Deleted' });
      fetchDomainData();
    }
  };

  const handleRegenerate = (policyType: string) => {
    navigate(`/generate/${policyType}?domain=${domainId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-bg-hero">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!domain) {
    return (
      <div className="min-h-screen flex items-center justify-center gradient-bg-hero">
        <p className="text-muted-foreground">Domain not found.</p>
      </div>
    );
  }

  const productType = (domain.product_type || 'website') as keyof typeof POLICIES_BY_PRODUCT;
  const availablePolicyIds = POLICIES_BY_PRODUCT[productType] ?? POLICIES_BY_PRODUCT.website;
  const availableDocTypes = documentTypes.filter((d) => availablePolicyIds.includes(d.id));
  const isWebsite = productType === 'website';

  return (
    <div className="min-h-screen gradient-bg-hero">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/dashboard')}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl gradient-bg-primary flex items-center justify-center">
                  <Feather className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="font-display font-bold text-xl">ClauseCraft</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-4xl">
          {/* Project Header */}
          <div className="mb-8 opacity-0 animate-fade-in">
            <div className="flex items-center gap-3 mb-2">
              <Globe className="w-8 h-8 text-primary" />
              <h1 className="font-display text-3xl font-bold text-foreground">
                {domain.project_name || domain.domain_name}
              </h1>
              {domain.product_type && (
                <Badge variant="secondary">{domain.product_type}</Badge>
              )}
              {domain.category && (
                <Badge variant="outline">{domain.category}</Badge>
              )}
            </div>
            <p className="text-muted-foreground">
              Added {new Date(domain.created_at).toLocaleDateString()}
            </p>
          </div>

          <Tabs defaultValue="generate" className="opacity-0 animate-fade-in stagger-1">
            <TabsList className="mb-6 grid w-full grid-cols-4">
              <TabsTrigger value="generate" className="gap-2">
                <FileText className="w-4 h-4" />
                Generate Policy
              </TabsTrigger>
              <TabsTrigger value="history" className="gap-2">
                <History className="w-4 h-4" />
                Policies History
              </TabsTrigger>
              <TabsTrigger value="scan" className="gap-2">
                <Scan className="w-4 h-4" />
                Scan Results
              </TabsTrigger>
              <TabsTrigger value="settings" className="gap-2">
                <Settings className="w-4 h-4" />
                Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="generate" className="space-y-6">
              <div className="glass-card rounded-2xl p-8">
                <h2 className="font-display text-xl font-semibold text-foreground mb-4">
                  Generate Policy
                </h2>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Select value={selectedDocType} onValueChange={setSelectedDocType}>
                    <SelectTrigger className="h-12 flex-1 bg-background">
                      <SelectValue placeholder="Select document type" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {availableDocTypes.map((doc) => (
                        <SelectItem key={doc.id} value={doc.id}>
                          {doc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="hero" size="lg" onClick={handleGeneratePolicy}>
                    <FileText className="w-5 h-5" />
                    Generate
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="history" className="space-y-6">
              <div className="glass-card rounded-2xl p-8">
                <h2 className="font-display text-xl font-semibold text-foreground mb-4">
                  Generated Policies
                </h2>

                {policies.filter((p) => !selectedDocType || p.policy_type === selectedDocType).length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-muted-foreground">
                      {selectedDocType && policies.length > 0
                        ? `No ${documentTypes.find((d) => d.id === selectedDocType)?.name ?? selectedDocType} policies yet.`
                        : 'No policies generated yet.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {policies
                      .filter((p) => !selectedDocType || p.policy_type === selectedDocType)
                      .map((policy) => {
                      const docType = documentTypes.find(
                        (d) => d.id === policy.policy_type
                      );
                      return (
                        <div
                          key={policy.id}
                          className="flex items-center justify-between p-5 rounded-xl border border-border/50"
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="w-5 h-5 text-primary" />
                            <div>
                              <h3 className="font-medium text-foreground">
                                {docType?.name || policy.policy_type}
                              </h3>
                              <p className="text-xs text-muted-foreground">
                                Created {new Date(policy.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {(plan === 'premium' || plan === 'pro') && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRegenerate(policy.policy_type)}
                              >
                                <RefreshCw className="w-4 h-4" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const blob = new Blob([policy.content_html], {
                                  type: 'text/html',
                                });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `${policy.policy_type}.html`;
                                a.click();
                                URL.revokeObjectURL(url);
                              }}
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeletePolicy(policy.id)}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="scan" className="space-y-6">
              <div className="glass-card rounded-2xl p-8">
                <h2 className="font-display text-xl font-semibold text-foreground mb-4">
                  Technical Scan
                </h2>

                {!isWebsite ? (
                  <div className="rounded-xl border border-border/50 p-6 bg-muted/20">
                    <p className="text-muted-foreground">
                      Technical scan is available only for websites.
                    </p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Your project type is <strong>{domain.product_type || 'website'}</strong>. To use technical scanning, add a website project.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-sm text-muted-foreground">
                        Compare your generated policy against your website's actual behavior.
                      </p>
                      <Button
                        variant="outline"
                        onClick={() =>
                          navigate(`/generate/privacy-policy?domain=${domainId}&scan=true`)
                        }
                      >
                        <Scan className="w-4 h-4 mr-1" />
                        Run Scan
                      </Button>
                    </div>

                    {plan === 'basic' && (
                      <div className="bg-muted/50 rounded-xl p-4 border border-border/50">
                        <p className="text-sm text-muted-foreground">
                          <Crown className="w-4 h-4 inline mr-1" />
                          Upgrade to Premium for automatic monitoring and scan history.
                        </p>
                        <Button
                          variant="link"
                          size="sm"
                          className="p-0 h-auto mt-1 text-primary"
                          onClick={() => navigate('/pricing')}
                        >
                          Upgrade →
                        </Button>
                      </div>
                    )}

                    {(plan === 'premium' || plan === 'pro') && scans.length > 0 && (
                      <div className="mt-6 space-y-3">
                        <h3 className="text-sm font-medium text-foreground">Scan History</h3>
                        {scans.map((scan) => {
                          const snapshot = scan.snapshot_json as Record<string, unknown>;
                          const mismatches = (snapshot.mismatches as number) || 0;

                          return (
                            <div
                              key={scan.id}
                              className="flex items-center justify-between p-4 rounded-xl border border-border/50"
                            >
                              <div className="flex items-center gap-3">
                                <Clock className="w-4 h-4 text-muted-foreground" />
                                <div>
                                  <p className="text-sm font-medium text-foreground">
                                    {new Date(scan.scan_date).toLocaleDateString()}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {new Date(scan.scan_date).toLocaleTimeString()}
                                  </p>
                                </div>
                              </div>
                              <Badge
                                className={
                                  mismatches === 0
                                    ? 'bg-primary/10 text-primary'
                                    : mismatches <= 2
                                    ? 'bg-accent/10 text-accent-foreground'
                                    : 'bg-destructive/10 text-destructive'
                                }
                              >
                                {mismatches === 0 ? 'Low Risk' : mismatches <= 2 ? 'Medium Risk' : 'High Risk'}
                              </Badge>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <div className="glass-card rounded-2xl p-8">
                <h2 className="font-display text-xl font-semibold text-foreground mb-4">
                  Project Settings
                </h2>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">Project Name</p>
                    <p className="text-muted-foreground">{domain.project_name || domain.domain_name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">URL / App</p>
                    <p className="text-muted-foreground">{domain.domain_name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Product Type</p>
                    <p className="text-muted-foreground">{domain.product_type || 'website'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Category</p>
                    <p className="text-muted-foreground">{domain.category || '—'}</p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-8">
            <LegalDisclaimer variant="inline" />
          </div>
        </div>
      </main>
    </div>
  );
};

export default DomainDetails;
