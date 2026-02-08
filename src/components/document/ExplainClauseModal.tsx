import { GeneratedClause } from '@/types/document';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { User, Scale, FileText } from 'lucide-react';

interface ExplainClauseModalProps {
  clause: GeneratedClause | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ExplainClauseModal({ clause, open, onOpenChange }: ExplainClauseModalProps) {
  if (!clause) return null;

  const hasUser = !!clause.explanation_user;
  const hasRegulator = !!clause.explanation_regulator || !!clause.legal_basis || (clause.trigger_fields && clause.trigger_fields.length > 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-lg mx-4 sm:mx-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Explain this clause
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground border-l-2 border-primary pl-3">
            {clause.content}
          </p>

          <Tabs defaultValue="user" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="user" className="gap-2">
                <User className="w-4 h-4" />
                User mode
              </TabsTrigger>
              <TabsTrigger value="regulator" className="gap-2">
                <Scale className="w-4 h-4" />
                Regulator mode
              </TabsTrigger>
            </TabsList>

            <TabsContent value="user" className="pt-4">
              <h4 className="text-sm font-semibold text-foreground mb-2">Plain English</h4>
              <p className="text-sm text-muted-foreground">
                {clause.explanation_user || 'This clause was generated from your questionnaire answers and describes how we handle this aspect of our service.'}
              </p>
            </TabsContent>

            <TabsContent value="regulator" className="pt-4 space-y-4">
              {clause.legal_basis && (
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Legal basis</h4>
                  <Badge variant="secondary" className="font-mono text-xs">
                    {clause.legal_basis}
                  </Badge>
                </div>
              )}
              {clause.explanation_regulator && (
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Why this clause exists</h4>
                  <p className="text-sm text-muted-foreground">
                    {clause.explanation_regulator}
                  </p>
                </div>
              )}
              {(clause.trigger_fields?.length || clause.questionText) && (
                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Triggered by</h4>
                  <p className="text-sm text-muted-foreground">
                    {clause.questionText
                      ? `Your answer to: "${clause.questionText}"`
                      : clause.trigger_fields?.join(', ') || '—'}
                  </p>
                </div>
              )}
              {!clause.legal_basis && !clause.explanation_regulator && (!clause.trigger_fields || clause.trigger_fields.length === 0) && (
                <p className="text-sm text-muted-foreground">
                  No regulator-specific details stored for this clause.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
