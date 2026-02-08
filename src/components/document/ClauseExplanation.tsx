import { GeneratedClause } from '@/types/document';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { HelpCircle, MessageSquare, CheckCircle2, ArrowRight } from 'lucide-react';

interface ClauseExplanationProps {
  clause: GeneratedClause;
}

const formatAnswer = (answer: string | boolean | string[]): string => {
  if (typeof answer === 'boolean') return answer ? 'Yes' : 'No';
  if (Array.isArray(answer)) return answer.join(', ');
  return answer;
};

const getAnswerType = (answer: string | boolean | string[]): string => {
  if (typeof answer === 'boolean') return 'Yes/No Question';
  if (Array.isArray(answer)) return 'Multiple Selection';
  return 'Text Input';
};

export const ClauseExplanation = ({ clause }: ClauseExplanationProps) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1 text-xs text-muted-foreground hover:text-primary"
        >
          <HelpCircle className="w-3 h-3" />
          Why this clause?
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-primary" />
            Clause Explanation
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Clause Info */}
          <div>
            <h4 className="text-sm font-medium text-foreground mb-2">
              {clause.title}
            </h4>
            <p className="text-sm text-muted-foreground">
              {clause.content}
            </p>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">Generated from</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Question */}
          <div className="p-4 rounded-lg bg-muted/50 border border-border">
            <div className="flex items-start gap-3">
              <MessageSquare className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="flex-1">
                <Badge variant="outline" className="mb-2 text-xs">
                  {getAnswerType(clause.answer)}
                </Badge>
                <p className="text-sm font-medium text-foreground">
                  {clause.questionText}
                </p>
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div className="flex justify-center">
            <ArrowRight className="w-5 h-5 text-muted-foreground rotate-90" />
          </div>

          {/* Answer */}
          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs text-muted-foreground mb-1">Your Answer</p>
                <p className="text-sm font-semibold text-primary">
                  {formatAnswer(clause.answer)}
                </p>
              </div>
            </div>
          </div>

          {/* Explanation */}
          <div className="p-4 rounded-lg bg-accent/5 border border-accent/20">
            <h5 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-accent" />
              Why This Matters
            </h5>
            <p className="text-sm text-muted-foreground">
              {typeof clause.answer === 'boolean' ? (
                clause.answer ? (
                  <>
                    Because you answered <strong>"Yes"</strong> to this question, 
                    this clause is included to inform users about this practice.
                  </>
                ) : (
                  <>
                    Your <strong>"No"</strong> answer means this clause explicitly 
                    states what your service does not do.
                  </>
                )
              ) : (
                <>
                  Your specific answer <strong>"{formatAnswer(clause.answer)}"</strong> has 
                  been incorporated into this clause to provide clear and accurate 
                  information to your users.
                </>
              )}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
