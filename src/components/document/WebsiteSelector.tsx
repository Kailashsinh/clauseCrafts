import { useWebsiteStore } from '@/store/websiteStore';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Globe, Clock, Trash2, Plus } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';

interface WebsiteSelectorProps {
  onSelect: (domain: string) => void;
  onNewProject: () => void;
}

const formatDate = (date: Date): string => {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const WebsiteSelector = ({ onSelect, onNewProject }: WebsiteSelectorProps) => {
  const { getRecentWebsites, currentDomain, deleteProject } = useWebsiteStore();
  const recentWebsites = getRecentWebsites();

  const handleDelete = (domain: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteProject(domain);
    toast({
      title: 'Project Deleted',
      description: `${domain} has been removed.`,
    });
  };

  if (recentWebsites.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
          <Globe className="w-4 h-4 text-primary" />
          Recent Websites
        </h4>
        <Badge variant="secondary" className="text-xs">
          {recentWebsites.length} project{recentWebsites.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      <Select
        value={currentDomain || undefined}
        onValueChange={onSelect}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select a recent website..." />
        </SelectTrigger>
        <SelectContent>
          {recentWebsites.map((website) => (
            <SelectItem key={website.domain} value={website.domain}>
              <div className="flex items-center justify-between w-full gap-4">
                <div className="flex items-center gap-2">
                  <Globe className="w-3 h-3 text-muted-foreground" />
                  <span>{website.displayUrl}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  {formatDate(website.lastUpdated)}
                </div>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Website List */}
      <div className="space-y-2 mt-4">
        {recentWebsites.slice(0, 5).map((website) => (
          <div
            key={website.domain}
            className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
              currentDomain === website.domain
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50 hover:bg-muted/50'
            }`}
            onClick={() => onSelect(website.domain)}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Globe className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  {website.domain}
                </p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDate(website.lastUpdated)}
                </p>
              </div>
            </div>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Website Project?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete all data for {website.domain}, 
                    including answers, generated documents, and scan history. 
                    This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={(e) => handleDelete(website.domain, e)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ))}
      </div>

      <Button
        variant="outline"
        className="w-full gap-2 mt-2"
        onClick={onNewProject}
      >
        <Plus className="w-4 h-4" />
        New Website Project
      </Button>
    </div>
  );
};
