 import { DetectedService, ScanCategory } from '@/types/scan';
 import { 
   BarChart3, 
   Megaphone, 
   CreditCard, 
   UserCheck, 
   Mail,
   MessageCircle,
   Server,
   Video,
   Bug,
   Package
 } from 'lucide-react';
 
 interface DetectedServicesCardProps {
   services: DetectedService[];
 }
 
 const categoryConfig: Record<ScanCategory, { icon: React.ElementType; label: string; color: string }> = {
   analytics: { icon: BarChart3, label: 'Analytics', color: 'text-blue-500' },
   advertising: { icon: Megaphone, label: 'Advertising', color: 'text-orange-500' },
   payments: { icon: CreditCard, label: 'Payments', color: 'text-green-500' },
   authentication: { icon: UserCheck, label: 'Authentication', color: 'text-purple-500' },
   marketing: { icon: Mail, label: 'Marketing', color: 'text-pink-500' },
   support: { icon: MessageCircle, label: 'Support', color: 'text-cyan-500' },
   cdn: { icon: Server, label: 'CDN', color: 'text-gray-500' },
   media: { icon: Video, label: 'Media', color: 'text-red-500' },
   'error-monitoring': { icon: Bug, label: 'Error Monitoring', color: 'text-yellow-500' },
   other: { icon: Package, label: 'Other', color: 'text-slate-500' },
 };
 
 export const DetectedServicesCard = ({ services }: DetectedServicesCardProps) => {
   // Group services by category
   const grouped = services.reduce((acc, service) => {
     if (!acc[service.category]) {
       acc[service.category] = [];
     }
     acc[service.category].push(service);
     return acc;
   }, {} as Record<ScanCategory, DetectedService[]>);
 
   const categories = Object.entries(grouped) as [ScanCategory, DetectedService[]][];
 
   if (services.length === 0) {
     return (
       <div className="glass-card rounded-2xl p-6 text-center">
         <p className="text-muted-foreground">No third-party services detected</p>
       </div>
     );
   }
 
   return (
     <div className="glass-card rounded-2xl p-6">
       <h3 className="font-display text-lg font-semibold text-foreground mb-4">
         Detected Third-Party Services ({services.length})
       </h3>
       
       <div className="space-y-4">
         {categories.map(([category, categoryServices]) => {
           const config = categoryConfig[category];
           const Icon = config.icon;
           
           return (
             <div key={category}>
               <div className="flex items-center gap-2 mb-2">
                 <Icon className={`w-4 h-4 ${config.color}`} />
                 <span className="text-sm font-medium text-foreground">
                   {config.label}
                 </span>
                 <span className="text-xs text-muted-foreground">
                   ({categoryServices.length})
                 </span>
               </div>
               <div className="flex flex-wrap gap-2 pl-6">
                 {categoryServices.map((service, i) => (
                   <span
                     key={i}
                     className="text-xs px-2 py-1 rounded-full bg-muted border border-border"
                     title={service.domain}
                   >
                     {service.name}
                   </span>
                 ))}
               </div>
             </div>
           );
         })}
       </div>
     </div>
   );
 };