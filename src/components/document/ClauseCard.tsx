import { useState } from 'react';
import { GeneratedClause } from '@/types/document';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { Edit2, Check, X, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ClauseExplanation } from './ClauseExplanation';

interface ClauseCardProps {
  clause: GeneratedClause;
  index: number;
  isHighlighted?: boolean;
  onAnswerUpdate: (questionId: string, newAnswer: string | boolean | string[]) => void;
}

export const ClauseCard = ({
  clause,
  index,
  isHighlighted = false,
  onAnswerUpdate,
}: ClauseCardProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(
    typeof clause.answer === 'string' ? clause.answer : ''
  );

  const handleSave = () => {
    if (typeof clause.answer === 'string') {
      onAnswerUpdate(clause.questionId, editValue);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(typeof clause.answer === 'string' ? clause.answer : '');
    setIsEditing(false);
  };

  const formatAnswer = (answer: string | boolean | string[]) => {
    if (typeof answer === 'boolean') return answer ? 'Yes' : 'No';
    if (Array.isArray(answer)) return answer.join(', ');
    return answer;
  };

  return (
    <div
      className={cn(
        'group relative rounded-xl border-2 p-5 transition-all duration-300',
        isHighlighted
          ? 'border-primary bg-primary/5 shadow-lg'
          : 'border-border/50 bg-card hover:border-primary/30 hover:shadow-md'
      )}
    >
      {/* Clause Header */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-3">
          <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 text-primary font-semibold text-sm">
            {index + 1}
          </span>
          <h4 className="font-semibold text-foreground">{clause.title}</h4>
        </div>

        <HoverCard>
          <HoverCardTrigger asChild>
            <Button variant="ghost" size="icon" className="shrink-0">
              <HelpCircle className="w-4 h-4 text-muted-foreground" />
            </Button>
          </HoverCardTrigger>
          <HoverCardContent className="w-80" side="left">
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">Source Question</p>
              <p className="text-sm text-muted-foreground">{clause.questionText}</p>
              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground">Your Answer</p>
                <p className="text-sm font-medium text-primary">
                  {formatAnswer(clause.answer)}
                </p>
              </div>
            </div>
          </HoverCardContent>
        </HoverCard>
      </div>

      {/* Clause Content */}
      <div className="pl-11">
        <p className="text-sm text-muted-foreground leading-relaxed mb-4">
          {clause.content}
        </p>

        {/* Source Attribution */}
        <Tooltip>
          <TooltipTrigger asChild>
            <p className="text-xs text-muted-foreground/70 italic cursor-help">
              Generated from question: "{clause.questionText}"
            </p>
          </TooltipTrigger>
          <TooltipContent side="bottom" className="max-w-xs">
            <p>Your answer: <strong>{formatAnswer(clause.answer)}</strong></p>
          </TooltipContent>
        </Tooltip>

        {/* Editable Answer Section (for text inputs) */}
        {typeof clause.answer === 'string' && (
          <div className="mt-4 pt-4 border-t border-border/50">
            {isEditing ? (
              <div className="space-y-3">
                <label className="text-xs font-medium text-muted-foreground">
                  Edit your answer:
                </label>
                {clause.answer.length > 50 ? (
                  <Textarea
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="min-h-[80px]"
                  />
                ) : (
                  <Input
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                  />
                )}
                <div className="flex gap-2">
                  <Button size="sm" onClick={handleSave}>
                    <Check className="w-3 h-3 mr-1" /> Save
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleCancel}>
                    <X className="w-3 h-3 mr-1" /> Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit2 className="w-3 h-3 mr-1" /> Edit Answer
                </Button>
                <ClauseExplanation clause={clause} />
              </div>
            )}
          </div>
        )}

        {/* Explanation button for non-text clauses */}
        {typeof clause.answer !== 'string' && (
          <div className="mt-4 pt-4 border-t border-border/50">
            <ClauseExplanation clause={clause} />
          </div>
        )}
      </div>
    </div>
  );
};
