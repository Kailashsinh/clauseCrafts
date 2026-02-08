 import { FeatureSnapshot } from '@/types/scan';
 import { 
   BarChart3, 
   Megaphone, 
   CreditCard, 
   Cookie, 
   UserCheck, 
   Mail,
   Server,
   Video,
   Bug,
   Package,
   Check,
   X
 } from 'lucide-react';
 
 interface FeatureSnapshotCardProps {
   snapshot: FeatureSnapshot;
 }
 
 const featureConfig: Record<keyof FeatureSnapshot, { icon: React.ElementType; label: string }> = {
   analytics_used: { icon: BarChart3, label: 'Analytics' },
   ads_used: { icon: Megaphone, label: 'Advertising' },
   payments_used: { icon: CreditCard, label: 'Payments' },
   third_party_cookies_used: { icon: Cookie, label: 'Third-Party Cookies' },
   authentication_used: { icon: UserCheck, label: 'Authentication' },
   marketing_used: { icon: Mail, label: 'Marketing' },
   cdn_used: { icon: Server, label: 'CDN' },
   media_used: { icon: Video, label: 'Media' },
   error_monitoring_used: { icon: Bug, label: 'Error Monitoring' },
   other_services_used: { icon: Package, label: 'Other Services' },
 };
 
 export const FeatureSnapshotCard = ({ snapshot }: FeatureSnapshotCardProps) => {
   const entries = Object.entries(snapshot) as [keyof FeatureSnapshot, boolean][];
   const detected = entries.filter(([, value]) => value);
   const notDetected = entries.filter(([, value]) => !value);
 
   return (
     <div className="glass-card rounded-2xl p-6">
       <h3 className="font-display text-lg font-semibold text-foreground mb-4">
         Feature Snapshot
       </h3>
       
       <div className="grid sm:grid-cols-2 gap-3">
         {detected.map(([key]) => {
           const config = featureConfig[key];
           const Icon = config.icon;
           return (
             <div
               key={key}
               className="flex items-center gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20"
             >
               <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                 <Icon className="w-4 h-4 text-primary" />
               </div>
               <span className="text-sm font-medium text-foreground flex-1">
                 {config.label}
               </span>
               <Check className="w-4 h-4 text-primary" />
             </div>
           );
         })}
         {notDetected.map(([key]) => {
           const config = featureConfig[key];
           const Icon = config.icon;
           return (
             <div
               key={key}
               className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border/50"
             >
               <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                 <Icon className="w-4 h-4 text-muted-foreground" />
               </div>
               <span className="text-sm text-muted-foreground flex-1">
                 {config.label}
               </span>
               <X className="w-4 h-4 text-muted-foreground" />
             </div>
           );
         })}
       </div>
       
       <p className="mt-4 text-xs text-muted-foreground">
         Detected {detected.length} feature{detected.length !== 1 ? 's' : ''} on your website
       </p>
     </div>
   );
 };