import { useNavigate } from 'react-router-dom';
import { Feather, Eye, Code, History, Home, ChevronLeft, ChevronRight, Scan, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { LegalDisclaimer } from './LegalDisclaimer';
import { useState } from 'react';

type TabType = 'preview' | 'html' | 'history' | 'scan' | 'timeline';

interface DocumentSidebarProps {
  documentName: string;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  hasDocument: boolean;
  hasScanResult?: boolean;
  /** Mobile sheet: controlled open state */
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
}

export const DocumentSidebar = ({
  documentName,
  activeTab,
  onTabChange,
  hasDocument,
  hasScanResult: _hasScanResult = false,
  mobileOpen = false,
  onMobileOpenChange,
}: DocumentSidebarProps) => {
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const navItems: { id: TabType; label: string; icon: typeof Eye; disabled: boolean }[] = [
    { id: 'preview', label: 'Document Preview', icon: Eye, disabled: !hasDocument },
    { id: 'html', label: 'HTML Code', icon: Code, disabled: !hasDocument },
    { id: 'history', label: 'Version History', icon: History, disabled: !hasDocument },
    { id: 'scan', label: 'Technical Scan', icon: Scan, disabled: !hasDocument },
    { id: 'timeline', label: 'Scan Timeline', icon: Clock, disabled: !hasDocument },
  ];

  const sidebarContent = (
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="p-4 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-bg-primary flex items-center justify-center shrink-0">
              <Feather className="w-5 h-5 text-primary-foreground" />
            </div>
            {(!collapsed || onMobileOpenChange) && (
              <span className="font-display font-bold text-lg">ClauseCraft</span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          <Button
            variant="ghost"
            className={cn(
              'w-full justify-start gap-3 mb-4',
              (collapsed && !onMobileOpenChange) && 'justify-center px-2'
            )}
            onClick={() => {
            navigate('/');
            onMobileOpenChange?.(false);
          }}
          >
            <Home className="w-4 h-4 shrink-0" />
            {(!collapsed || onMobileOpenChange) && 'Home'}
          </Button>

          {hasDocument && (!collapsed || onMobileOpenChange) && (
            <div className="px-2 py-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {documentName}
              </p>
            </div>
          )}

          {navItems.map((item) => (
            <Button
              key={item.id}
              variant={activeTab === item.id ? 'secondary' : 'ghost'}
              className={cn(
                'w-full justify-start gap-3',
                (collapsed && !onMobileOpenChange) && 'justify-center px-2',
                item.disabled && 'opacity-50 pointer-events-none'
              )}
              onClick={() => {
                onTabChange(item.id);
                onMobileOpenChange?.(false);
              }}
              disabled={item.disabled}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {(!collapsed || onMobileOpenChange) && item.label}
            </Button>
          ))}
        </nav>

        {/* Disclaimer */}
        {(!collapsed || onMobileOpenChange) && (
          <div className="p-3">
            <LegalDisclaimer variant="compact" />
          </div>
        )}

        {/* Collapse Toggle (desktop only; mobile drawer shows full content) */}
        {!onMobileOpenChange && (
          <div className="p-3 border-t border-border/50">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-center"
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <>
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Collapse
                </>
              )}
            </Button>
          </div>
        )}
      </div>
  );

  return (
    <>
      {/* Desktop: fixed sidebar (hidden on mobile) */}
      <aside
        className={cn(
          'hidden lg:flex fixed left-0 top-0 h-full bg-card border-r border-border/50 z-40 transition-all duration-300 flex-col',
          collapsed ? 'w-16' : 'w-64'
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile: Sheet drawer (only render when controlled) */}
      {onMobileOpenChange && (
        <Sheet open={mobileOpen} onOpenChange={onMobileOpenChange}>
          <SheetContent side="left" className="w-[280px] p-0 sm:max-w-[280px]">
            <SheetTitle className="sr-only">Document navigation</SheetTitle>
            <div className="flex flex-col h-full pt-4 overflow-y-auto">
              {sidebarContent}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </>
  );
};
