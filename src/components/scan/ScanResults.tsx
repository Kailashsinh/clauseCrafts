import { ComparisonResult, ScanResult } from '@/types/scan';
import { getScanSummary } from '@/lib/scanComparison';
import { 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  ExternalLink,
  Clock,
  Globe
} from 'lucide-react';
import { FeatureSnapshotCard } from './FeatureSnapshotCard';
import { Badge } from '@/components/ui/badge';
import { RiskIndicator } from './RiskIndicator';
 
 interface ScanResultsProps {
   result: ScanResult;
 }
 
 const StatusIcon = ({ status }: { status: ComparisonResult['status'] }) => {
   switch (status) {
     case 'match':
       return <CheckCircle2 className="w-5 h-5 text-primary" />;
     case 'mismatch':
       return <XCircle className="w-5 h-5 text-destructive" />;
     case 'over-declared':
       return <AlertTriangle className="w-5 h-5 text-accent" />;
   }
 };
 
 const StatusBadge = ({ status }: { status: ComparisonResult['status'] }) => {
   switch (status) {
     case 'match':
       return (
         <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
           ✅ Match
         </Badge>
       );
     case 'mismatch':
       return (
         <Badge variant="destructive" className="bg-destructive/10 text-destructive border-destructive/20">
           ❌ Missing Clause
         </Badge>
       );
     case 'over-declared':
       return (
         <Badge variant="secondary" className="bg-accent/10 text-accent-foreground border-accent/20">
           ⚠️ Over-Declared
         </Badge>
       );
   }
 };
 
export const ScanResults = ({ result }: ScanResultsProps) => {
  const summary = getScanSummary(result.comparisons);
  
  return (
    <div className="space-y-6">
      {/* Risk Indicator */}
      <RiskIndicator comparisons={result.comparisons} variant="card" />

      {/* Header */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-foreground mb-1">
              Scan Results
            </h3>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Globe className="w-4 h-4" />
                {result.url}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {result.scannedAt.toLocaleTimeString()}
              </span>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 rounded-xl bg-primary/5 border border-primary/20">
            <div className="text-2xl font-bold text-primary">{summary.matches}</div>
            <div className="text-xs text-muted-foreground">Matches</div>
          </div>
          <div className="text-center p-4 rounded-xl bg-destructive/5 border border-destructive/20">
            <div className="text-2xl font-bold text-destructive">{summary.mismatches}</div>
            <div className="text-xs text-muted-foreground">Mismatches</div>
          </div>
          <div className="text-center p-4 rounded-xl bg-accent/5 border border-accent/20">
            <div className="text-2xl font-bold text-accent">{summary.overDeclared}</div>
            <div className="text-xs text-muted-foreground">Over-Declared</div>
          </div>
        </div>
      </div>
 
       {/* Feature Snapshot */}
       <FeatureSnapshotCard snapshot={result.snapshot} />
 
       {/* Detailed Comparison */}
       <div className="glass-card rounded-2xl p-6">
         <h3 className="font-display text-lg font-semibold text-foreground mb-4">
           Detailed Comparison
         </h3>
         
         <div className="space-y-3">
           {result.comparisons.map((comparison, index) => (
             <div
               key={index}
               className={`p-4 rounded-xl border ${
                 comparison.status === 'match' 
                   ? 'bg-primary/5 border-primary/20'
                   : comparison.status === 'mismatch'
                   ? 'bg-destructive/5 border-destructive/20'
                   : 'bg-accent/5 border-accent/20'
               }`}
             >
               <div className="flex items-start gap-3">
                 <StatusIcon status={comparison.status} />
                 <div className="flex-1">
                   <div className="flex items-center justify-between mb-1">
                     <span className="font-medium text-foreground">
                       {comparison.feature}
                     </span>
                     <StatusBadge status={comparison.status} />
                   </div>
                   
                   <p className="text-sm text-muted-foreground mb-2">
                     {comparison.status === 'match' && (
                       <>Feature detected and disclosed in clause: <strong>{comparison.relatedClause}</strong></>
                     )}
                     {comparison.status === 'mismatch' && (
                       <>Feature detected on website but <strong>no matching clause</strong> in your policy</>
                     )}
                     {comparison.status === 'over-declared' && (
                       <>Clause <strong>{comparison.relatedClause}</strong> declared but feature not detected on website</>
                     )}
                   </p>
 
                   {comparison.detectedServices && comparison.detectedServices.length > 0 && (
                     <div className="flex flex-wrap gap-2 mt-2">
                       {comparison.detectedServices.map((service, i) => (
                         <span
                           key={i}
                           className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-background border border-border"
                         >
                           <ExternalLink className="w-3 h-3" />
                           {service.name}
                         </span>
                       ))}
                     </div>
                   )}
                 </div>
               </div>
             </div>
           ))}
         </div>
       </div>
 
       {/* Disclaimer */}
       <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border border-border">
         <AlertTriangle className="w-5 h-5 text-muted-foreground shrink-0" />
         <p className="text-xs text-muted-foreground">
           This scan analyzes only publicly visible website behavior (HTML, scripts, network requests).
           It does not constitute legal advice or guarantee compliance with any regulations.
         </p>
       </div>
     </div>
   );
 };