import { useState } from 'react';
import { ComparisonResult } from '@/types/scan';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, Plus, X, Sparkles } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface SuggestionCardsProps {
  mismatches: ComparisonResult[];
  onAddClause: (feature: string, featureKey: string) => void;
}

const FEATURE_SUGGESTIONS: Record<string, { title: string; description: string; clauseText: string }> = {
  analytics_used: {
    title: 'Analytics Disclosure',
    description: 'We detected analytics tools on your website.',
    clauseText: 'We use analytics tools to understand how visitors interact with our website.',
  },
  ads_used: {
    title: 'Advertising Disclosure',
    description: 'We detected advertising services on your website.',
    clauseText: 'We display third-party advertisements and use advertising tracking technologies.',
  },
  payments_used: {
    title: 'Payment Processing',
    description: 'We detected payment processing on your website.',
    clauseText: 'We collect and process payment information through secure third-party payment processors.',
  },
  third_party_cookies_used: {
    title: 'Third-Party Cookies',
    description: 'We detected third-party cookies on your website.',
    clauseText: 'We use third-party cookies for analytics, advertising, and functionality purposes.',
  },
  authentication_used: {
    title: 'Authentication Services',
    description: 'We detected authentication services on your website.',
    clauseText: 'We use third-party authentication services to verify user identity.',
  },
  marketing_used: {
    title: 'Marketing Tools',
    description: 'We detected marketing/CRM tools on your website.',
    clauseText: 'We use marketing tools to communicate with and understand our users.',
  },
  cdn_used: {
    title: 'CDN Services',
    description: 'We detected content delivery networks on your website.',
    clauseText: 'We use content delivery networks to improve website performance.',
  },
  media_used: {
    title: 'Embedded Media',
    description: 'We detected embedded media services on your website.',
    clauseText: 'We embed media content from third-party platforms.',
  },
  error_monitoring_used: {
    title: 'Error Monitoring',
    description: 'We detected error monitoring tools on your website.',
    clauseText: 'We use error monitoring services to improve website stability.',
  },
  other_services_used: {
    title: 'Other Third-Party Services',
    description: 'We detected other third-party services on your website.',
    clauseText: 'We use various third-party services to enhance our website functionality.',
  },
};

export const SuggestionCards = ({ mismatches, onAddClause }: SuggestionCardsProps) => {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [added, setAdded] = useState<Set<string>>(new Set());

  const activeSuggestions = mismatches.filter(
    (m) => !dismissed.has(m.featureKey) && !added.has(m.featureKey)
  );

  if (activeSuggestions.length === 0) return null;

  const handleAdd = (mismatch: ComparisonResult) => {
    onAddClause(mismatch.feature, mismatch.featureKey);
    setAdded((prev) => new Set(prev).add(mismatch.featureKey));
    toast({
      title: 'Clause Added',
      description: `${mismatch.feature} disclosure clause has been added to your document.`,
    });
  };

  const handleDismiss = (featureKey: string) => {
    setDismissed((prev) => new Set(prev).add(featureKey));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
          <Lightbulb className="w-4 h-4 text-accent" />
        </div>
        <div>
          <h3 className="font-semibold text-foreground">Suggested Additions</h3>
          <p className="text-xs text-muted-foreground">
            Based on detected features not covered in your policy
          </p>
        </div>
        <Badge variant="secondary" className="ml-auto">
          {activeSuggestions.length} suggestion{activeSuggestions.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      <div className="grid gap-3">
        {activeSuggestions.map((mismatch) => {
          const suggestion = FEATURE_SUGGESTIONS[mismatch.featureKey];
          if (!suggestion) return null;

          return (
            <Card
              key={mismatch.featureKey}
              className="border-accent/30 bg-accent/5 overflow-hidden"
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="w-4 h-4 text-accent" />
                      <span className="font-medium text-foreground">
                        {suggestion.title}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">
                      {suggestion.description}
                    </p>
                    <p className="text-xs text-muted-foreground italic border-l-2 border-accent/30 pl-3">
                      "{suggestion.clauseText}"
                    </p>
                    
                    {mismatch.detectedServices && mismatch.detectedServices.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {mismatch.detectedServices.slice(0, 3).map((service, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {service.name}
                          </Badge>
                        ))}
                        {mismatch.detectedServices.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{mismatch.detectedServices.length - 3} more
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleAdd(mismatch)}
                      className="gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      Add Clause
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDismiss(mismatch.featureKey)}
                      className="gap-1 text-muted-foreground"
                    >
                      <X className="w-3 h-3" />
                      Ignore
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
