import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LegalDisclaimerProps {
  variant?: 'inline' | 'banner' | 'compact';
  className?: string;
}

export const LegalDisclaimer = ({
  variant = 'inline',
  className,
}: LegalDisclaimerProps) => {
  if (variant === 'compact') {
    return (
      <p className={cn('text-xs text-muted-foreground italic', className)}>
        <AlertTriangle className="w-3 h-3 inline mr-1" />
        This tool does not provide legal advice.
      </p>
    );
  }

  if (variant === 'banner') {
    return (
      <div
        className={cn(
          'fixed bottom-0 left-0 right-0 bg-accent/10 border-t border-accent/30 px-4 py-2 z-50 safe-area-pb',
          className
        )}
      >
        <div className="container mx-auto flex items-center justify-center gap-2 text-center">
          <AlertTriangle className="w-4 h-4 text-accent" />
          <p className="text-xs text-accent-foreground">
            <strong>Legal Notice:</strong> This tool does not provide legal advice.
            Please consult a qualified professional.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4 rounded-lg bg-accent/10 border border-accent/30',
        className
      )}
    >
      <AlertTriangle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-medium text-foreground mb-1">Legal Disclaimer</p>
        <p className="text-xs text-muted-foreground">
          This tool does not provide legal advice. The generated documents are templates
          based on your inputs and should be reviewed by a qualified legal professional
          before use.
        </p>
      </div>
    </div>
  );
};
