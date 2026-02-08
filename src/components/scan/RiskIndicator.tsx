import { ComparisonResult } from '@/types/scan';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Shield, ShieldAlert, ShieldX, AlertTriangle, Info } from 'lucide-react';

interface RiskIndicatorProps {
  comparisons: ComparisonResult[];
  variant?: 'badge' | 'card';
}

type RiskLevel = 'low' | 'medium' | 'high';

interface RiskInfo {
  level: RiskLevel;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: typeof Shield;
  description: string;
}

const calculateRisk = (comparisons: ComparisonResult[]): RiskInfo => {
  const mismatches = comparisons.filter((c) => c.status === 'mismatch').length;

  if (mismatches === 0) {
    return {
      level: 'low',
      label: 'Low Risk',
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      borderColor: 'border-primary/30',
      icon: Shield,
      description: 'All detected features are properly disclosed in your policy.',
    };
  }

  if (mismatches <= 2) {
    return {
      level: 'medium',
      label: 'Medium Risk',
      color: 'text-accent',
      bgColor: 'bg-accent/10',
      borderColor: 'border-accent/30',
      icon: ShieldAlert,
      description: 'Some detected features are not covered by your policy clauses.',
    };
  }

  return {
    level: 'high',
    label: 'High Risk',
    color: 'text-destructive',
    bgColor: 'bg-destructive/10',
    borderColor: 'border-destructive/30',
    icon: ShieldX,
    description: 'Multiple detected features are missing from your policy.',
  };
};

export const RiskIndicator = ({ comparisons, variant = 'card' }: RiskIndicatorProps) => {
  const risk = calculateRisk(comparisons);
  const Icon = risk.icon;
  const mismatchCount = comparisons.filter((c) => c.status === 'mismatch').length;
  const matchCount = comparisons.filter((c) => c.status === 'match').length;
  const overDeclaredCount = comparisons.filter((c) => c.status === 'over-declared').length;

  if (variant === 'badge') {
    return (
      <Badge
        variant="secondary"
        className={`${risk.bgColor} ${risk.color} ${risk.borderColor} border gap-1`}
      >
        <Icon className="w-3 h-3" />
        {risk.label}
      </Badge>
    );
  }

  return (
    <Card className={`${risk.borderColor} ${risk.bgColor} border-2`}>
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl ${risk.bgColor}`}>
            <Icon className={`w-8 h-8 ${risk.color}`} />
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className={`font-semibold text-lg ${risk.color}`}>{risk.label}</h3>
              <Badge variant="outline" className={`${risk.color} ${risk.borderColor}`}>
                {mismatchCount} issue{mismatchCount !== 1 ? 's' : ''}
              </Badge>
            </div>

            <p className="text-sm text-muted-foreground mb-4">{risk.description}</p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-2 rounded-lg bg-primary/10 border border-primary/20">
                <div className="text-lg font-bold text-primary">{matchCount}</div>
                <div className="text-xs text-muted-foreground">Matches</div>
              </div>
              <div className="text-center p-2 rounded-lg bg-destructive/10 border border-destructive/20">
                <div className="text-lg font-bold text-destructive">{mismatchCount}</div>
                <div className="text-xs text-muted-foreground">Mismatches</div>
              </div>
              <div className="text-center p-2 rounded-lg bg-accent/10 border border-accent/20">
                <div className="text-lg font-bold text-accent">{overDeclaredCount}</div>
                <div className="text-xs text-muted-foreground">Over-declared</div>
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="flex items-start gap-2 mt-4 pt-4 border-t border-border/50">
          <Info className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            Risk level is based on mismatch between policy and detected website behavior. 
            This is not legal advice.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
