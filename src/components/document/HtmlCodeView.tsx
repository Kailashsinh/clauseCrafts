import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Copy, Check, Download, Code } from 'lucide-react';
import { downloadHtml } from '@/lib/documentExport';
import { toast } from '@/hooks/use-toast';

interface HtmlCodeViewProps {
  html: string;
  documentName: string;
}

export const HtmlCodeView = ({ html, documentName }: HtmlCodeViewProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(html);
    setCopied(true);
    toast({
      title: 'Copied!',
      description: 'HTML code copied to clipboard',
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const filename = documentName.toLowerCase().replace(/\s+/g, '-');
    downloadHtml(html, filename);
    toast({
      title: 'Downloaded!',
      description: 'HTML file saved successfully',
    });
  };

  // Syntax highlighting for HTML
  const highlightHtml = (code: string) => {
    return code
      .replace(/(&lt;!DOCTYPE[^&]*&gt;)/g, '<span class="text-purple-500">$1</span>')
      .replace(/(&lt;\/?)([\w-]+)/g, '<span class="text-rose-500">$1$2</span>')
      .replace(/([\w-]+)(=)/g, '<span class="text-amber-500">$1</span>$2')
      .replace(/("[^"]*")/g, '<span class="text-emerald-500">$1</span>');
  };

  const escapedHtml = html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-muted/50 border-b border-border">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Code className="w-4 h-4" />
          <span className="text-sm font-medium">HTML Code</span>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="w-4 h-4 mr-1" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-1" />
                Copy
              </>
            )}
          </Button>
          <Button variant="ghost" size="sm" onClick={handleDownload}>
            <Download className="w-4 h-4 mr-1" />
            Download
          </Button>
        </div>
      </div>

      {/* Code Area */}
      <ScrollArea className="h-[500px]">
        <pre className="p-4 text-sm font-mono leading-relaxed overflow-x-auto">
          <code
            dangerouslySetInnerHTML={{
              __html: highlightHtml(escapedHtml),
            }}
          />
        </pre>
      </ScrollArea>
    </div>
  );
};
