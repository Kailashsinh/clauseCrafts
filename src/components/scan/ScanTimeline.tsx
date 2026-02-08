import { useMemo } from 'react';
import { ScanSnapshot } from '@/store/websiteStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Clock, ArrowUp, ArrowDown, Minus, History, TrendingUp, TrendingDown } from 'lucide-react';

interface ScanTimelineProps {
  snapshots: ScanSnapshot[];
  currentSnapshot?: ScanSnapshot;
}

interface ChangeResult {
  added: string[];
  removed: string[];
}

const compareSnapshots = (current: ScanSnapshot, previous: ScanSnapshot): ChangeResult => {
  const currentDomains = new Set(current.thirdPartyDomains);
  const previousDomains = new Set(previous.thirdPartyDomains);

  const added = current.thirdPartyDomains.filter((d) => !previousDomains.has(d));
  const removed = previous.thirdPartyDomains.filter((d) => !currentDomains.has(d));

  return { added, removed };
};

const formatDate = (date: Date): string => {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const countFeatures = (snapshot: ScanSnapshot): number => {
  const features = snapshot.detectedFeatures;
  return Object.values(features).filter(Boolean).length;
};

export const ScanTimeline = ({ snapshots, currentSnapshot }: ScanTimelineProps) => {
  const changes = useMemo(() => {
    if (!currentSnapshot || snapshots.length < 2) return null;
    
    const previousSnapshot = snapshots.find((s) => s.id !== currentSnapshot.id);
    if (!previousSnapshot) return null;
    
    return compareSnapshots(currentSnapshot, previousSnapshot);
  }, [currentSnapshot, snapshots]);

  if (snapshots.length === 0) {
    return (
      <Card className="border-border/50">
        <CardContent className="p-6 text-center">
          <History className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
          <p className="text-sm text-muted-foreground">
            No scan history yet. Run a scan to start tracking changes.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Changes Since Last Scan */}
      {changes && (changes.added.length > 0 || changes.removed.length > 0) && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" />
              Changes Since Last Scan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {changes.added.length > 0 && (
              <div>
                <p className="text-xs font-medium text-primary flex items-center gap-1 mb-2">
                  <ArrowUp className="w-3 h-3" />
                  Newly Detected ({changes.added.length})
                </p>
                <div className="flex flex-wrap gap-1">
                  {changes.added.map((domain, i) => (
                    <Badge
                      key={i}
                      variant="secondary"
                      className="bg-primary/10 text-primary border-primary/20 text-xs"
                    >
                      {domain}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {changes.removed.length > 0 && (
              <div>
                <p className="text-xs font-medium text-destructive flex items-center gap-1 mb-2">
                  <ArrowDown className="w-3 h-3" />
                  No Longer Detected ({changes.removed.length})
                </p>
                <div className="flex flex-wrap gap-1">
                  {changes.removed.map((domain, i) => (
                    <Badge
                      key={i}
                      variant="secondary"
                      className="bg-destructive/10 text-destructive border-destructive/20 text-xs"
                    >
                      {domain}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {changes.added.length === 0 && changes.removed.length === 0 && (
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Minus className="w-4 h-4" />
                No changes detected since last scan
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <History className="w-4 h-4" />
            Scan History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[300px] pr-4">
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-border" />

              <div className="space-y-4">
                {snapshots.map((snapshot, index) => {
                  const isLatest = index === 0;
                  const featureCount = countFeatures(snapshot);
                  const serviceCount = snapshot.services.length;

                  return (
                    <div key={snapshot.id} className="relative pl-8">
                      {/* Timeline dot */}
                      <div
                        className={`absolute left-1.5 top-1.5 w-3 h-3 rounded-full border-2 ${
                          isLatest
                            ? 'bg-primary border-primary'
                            : 'bg-background border-muted-foreground/50'
                        }`}
                      />

                      <div
                        className={`p-3 rounded-lg border ${
                          isLatest
                            ? 'border-primary/30 bg-primary/5'
                            : 'border-border/50 bg-card/50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <Clock className="w-3 h-3 text-muted-foreground" />
                            <span className="text-sm font-medium">
                              {formatDate(snapshot.scanDate)}
                            </span>
                          </div>
                          {isLatest && (
                            <Badge variant="secondary" className="text-xs">
                              Latest
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                          <span className="flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            {featureCount} features
                          </span>
                          <span className="flex items-center gap-1">
                            <TrendingDown className="w-3 h-3" />
                            {serviceCount} services
                          </span>
                        </div>

                        {snapshot.services.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {snapshot.services.slice(0, 4).map((service, i) => (
                              <Badge
                                key={i}
                                variant="outline"
                                className="text-xs py-0"
                              >
                                {service.name}
                              </Badge>
                            ))}
                            {snapshot.services.length > 4 && (
                              <Badge variant="outline" className="text-xs py-0">
                                +{snapshot.services.length - 4}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};
