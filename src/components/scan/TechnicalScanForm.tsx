 import { useState } from 'react';
 import { Button } from '@/components/ui/button';
 import { Input } from '@/components/ui/input';
 import { Scan, Globe, AlertTriangle, Loader2 } from 'lucide-react';
 
interface TechnicalScanFormProps {
  onScan: (url: string) => Promise<void>;
  isScanning: boolean;
  disabled?: boolean;
}
 
 export const TechnicalScanForm = ({ onScan, isScanning, disabled = false }: TechnicalScanFormProps) => {
   const [url, setUrl] = useState('');
 
   const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     if (!url.trim()) return;
     
     let formattedUrl = url.trim();
     if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
       formattedUrl = `https://${formattedUrl}`;
     }
     
     await onScan(formattedUrl);
   };
 
   return (
     <div className="glass-card rounded-2xl p-6 border-2 border-dashed border-primary/30">
       <div className="flex items-start gap-4 mb-6">
         <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
           <Scan className="w-6 h-6 text-primary" />
         </div>
         <div>
           <h3 className="font-display text-lg font-semibold text-foreground mb-1">
             Technical Website Scan
           </h3>
           <p className="text-sm text-muted-foreground">
             Compare your generated policy against your website's actual behavior.
             This scan analyzes publicly visible elements only.
           </p>
         </div>
       </div>
 
       <form onSubmit={handleSubmit} className="space-y-4">
         <div className="flex gap-3">
           <div className="relative flex-1">
             <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
             <Input
               type="text"
               value={url}
               onChange={(e) => setUrl(e.target.value)}
               placeholder="Enter your website URL (e.g., example.com)"
               className="pl-10"
               disabled={isScanning}
             />
           </div>
          <Button 
            type="submit" 
            variant="default"
            disabled={!url.trim() || isScanning || disabled}
            title={disabled ? 'Complete and confirm your document first' : undefined}
             className="gap-2"
           >
             {isScanning ? (
               <>
                 <Loader2 className="w-4 h-4 animate-spin" />
                 Scanning...
               </>
             ) : (
               <>
                 <Scan className="w-4 h-4" />
                 Run Scan
               </>
             )}
           </Button>
         </div>
       </form>
 
       <div className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-accent/10 border border-accent/20">
         <AlertTriangle className="w-4 h-4 text-accent shrink-0 mt-0.5" />
         <p className="text-xs text-muted-foreground">
           <strong className="text-accent-foreground">Disclaimer:</strong> This scan analyzes only publicly visible website behavior. 
           It does not make legal compliance claims.
         </p>
       </div>
     </div>
   );
 };