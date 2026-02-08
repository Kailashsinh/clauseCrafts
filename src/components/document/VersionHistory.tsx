import { DocumentVersion } from '@/types/document';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History, RotateCcw, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface VersionHistoryProps {
  versions: DocumentVersion[];
  currentVersionId: string | null;
  onRestore: (versionId: string) => void;
}

export const VersionHistory = ({
  versions,
  currentVersionId,
  onRestore,
}: VersionHistoryProps) => {
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  if (versions.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <History className="w-10 h-10 mx-auto mb-3 opacity-50" />
        <p className="text-sm">No versions saved yet</p>
        <p className="text-xs mt-1">Versions are saved when you regenerate the document</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[400px]">
      <div className="space-y-2 p-1">
        {[...versions].reverse().map((version) => {
          const isCurrent = version.id === currentVersionId;
          return (
            <div
              key={version.id}
              className={cn(
                'flex items-center justify-between p-3 rounded-lg border transition-all',
                isCurrent
                  ? 'border-primary bg-primary/5'
                  : 'border-border/50 hover:border-primary/30 hover:bg-muted/50'
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold',
                    isCurrent
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  )}
                >
                  v{version.versionNumber}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Version {version.versionNumber}
                    {isCurrent && (
                      <span className="ml-2 text-xs text-primary">(Current)</span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(version.createdAt)}
                  </p>
                </div>
              </div>

              {!isCurrent && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRestore(version.id)}
                  className="text-xs"
                >
                  <RotateCcw className="w-3 h-3 mr-1" />
                  Restore
                </Button>
              )}

              {isCurrent && (
                <div className="flex items-center gap-1 text-primary text-xs">
                  <Check className="w-3 h-3" />
                  Active
                </div>
              )}
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
};
