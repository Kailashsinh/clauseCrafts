import { useState, useMemo } from 'react';
import { Question, Answer } from '@/types/questions';
import { useQuestionStore } from '@/store/questionStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Check, X, Loader2 } from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  isVisible: boolean;
  onAnswer: (answer: Answer) => void;
  currentAnswer?: Answer;
}

const QuestionCard = ({ question, isVisible, onAnswer, currentAnswer }: QuestionCardProps) => {
  const [localAnswer, setLocalAnswer] = useState<string | boolean | string[]>(
    currentAnswer?.answer ?? (question.type === 'multiselect' ? [] : '')
  );

  const handleAnswer = (value: string | boolean | string[]) => {
    setLocalAnswer(value);
    onAnswer({
      questionId: question.id,
      clauseId: question.clauseId,
      questionText: question.text,
      answer: value,
    });
  };

  if (!isVisible) return null;

  return (
    <div className="glass-card rounded-2xl p-6 sm:p-8 opacity-0 animate-fade-in-up">
      <Label className="text-lg font-medium text-foreground mb-4 block">
        {question.text}
        {question.required && <span className="text-destructive ml-1">*</span>}
      </Label>

      {question.type === 'yesno' && (
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-4">
          <Button
            type="button"
            variant={localAnswer === true ? 'default' : 'outline'}
            size="lg"
            className={cn(
              'flex-1 gap-2 transition-all',
              localAnswer === true && 'ring-2 ring-primary ring-offset-2'
            )}
            onClick={() => handleAnswer(true)}
          >
            <Check className="w-4 h-4" />
            Yes
          </Button>
          <Button
            type="button"
            variant={localAnswer === false ? 'default' : 'outline'}
            size="lg"
            className={cn(
              'flex-1 gap-2 transition-all',
              localAnswer === false && 'ring-2 ring-primary ring-offset-2'
            )}
            onClick={() => handleAnswer(false)}
          >
            <X className="w-4 h-4" />
            No
          </Button>
        </div>
      )}

      {question.type === 'text' && (
        <Input
          placeholder={question.placeholder}
          value={localAnswer as string}
          onChange={(e) => handleAnswer(e.target.value)}
          className="mt-4 h-12 text-base"
        />
      )}

      {question.type === 'dropdown' && question.options && (
        <Select
          value={localAnswer as string}
          onValueChange={(value) => handleAnswer(value)}
        >
          <SelectTrigger className="mt-4 h-12 text-base bg-background">
            <SelectValue placeholder="Select an option" />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            {question.options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {question.type === 'multiselect' && question.options && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
          {question.options.map((option) => {
            const isSelected = (localAnswer as string[]).includes(option.value);
            return (
              <div
                key={option.value}
                className={cn(
                  'flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all',
                  isSelected
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                )}
                onClick={() => {
                  const newAnswer = isSelected
                    ? (localAnswer as string[]).filter((v) => v !== option.value)
                    : [...(localAnswer as string[]), option.value];
                  handleAnswer(newAnswer);
                }}
              >
                <Checkbox
                  checked={isSelected}
                  className="pointer-events-none"
                />
                <span className="text-sm font-medium">{option.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface QuestionEngineProps {
  questions: Question[];
  onComplete: (answers: Answer[]) => void;
  isGenerating?: boolean;
}

export const QuestionEngine = ({ questions, onComplete, isGenerating = false }: QuestionEngineProps) => {
  const { answers, addAnswer, getAnswer } = useQuestionStore();

  const visibleQuestions = useMemo(() => {
    return questions.filter((question) => {
      if (!question.conditionalOn) return true;

      const dependentAnswer = getAnswer(question.conditionalOn.questionId);
      if (!dependentAnswer) return false;

      return dependentAnswer.answer === question.conditionalOn.answer;
    });
  }, [questions, answers, getAnswer]);

  const handleAnswer = (answer: Answer) => {
    addAnswer(answer);
  };

  const isComplete = useMemo(() => {
    return visibleQuestions.every((q) => {
      if (!q.required) return true;
      const answer = getAnswer(q.id);
      if (!answer) return false;
      if (q.type === 'text' && answer.answer === '') return false;
      if (q.type === 'multiselect' && (answer.answer as string[]).length === 0) return false;
      return true;
    });
  }, [visibleQuestions, answers, getAnswer]);

  const answeredCount = visibleQuestions.filter((q) => {
    const answer = getAnswer(q.id);
    if (!answer) return false;
    if (q.type === 'text' && answer.answer === '') return false;
    if (q.type === 'multiselect' && (answer.answer as string[]).length === 0) return false;
    if (q.type === 'yesno' && answer.answer === '') return false;
    return true;
  }).length;

  const progress = (answeredCount / visibleQuestions.length) * 100;

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div className="glass-card rounded-xl p-4 sticky top-20 z-40 max-w-full">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground">
            Progress
          </span>
          <span className="text-sm text-muted-foreground">
            {answeredCount} of {visibleQuestions.length} questions
          </span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full gradient-bg-primary transition-all duration-500 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {visibleQuestions.map((question, index) => (
          <QuestionCard
            key={question.id}
            question={question}
            isVisible={true}
            onAnswer={handleAnswer}
            currentAnswer={getAnswer(question.id)}
          />
        ))}
      </div>

      {/* Submit Button */}
      <div className="pt-6">
        <Button
          variant="hero"
          size="xl"
          className="w-full"
          disabled={!isComplete || isGenerating}
          onClick={() => onComplete(answers)}
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              Generating...
            </>
          ) : (
            'Generate Document'
          )}
        </Button>
        {!isComplete && (
          <p className="text-center text-sm text-muted-foreground mt-3">
            Please answer all required questions to continue
          </p>
        )}
      </div>
    </div>
  );
};
