import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Download,
  FileText,
  FileCode,
  FileType,
  File,
  Printer,
} from 'lucide-react';
import {
  downloadMarkdown,
  downloadText,
  downloadHtml,
  downloadDocx,
  downloadPdf,
} from '@/lib/documentExport';

interface DownloadMenuProps {
  markdown: string;
  html: string;
  documentName: string;
}

export const DownloadMenu = ({ markdown, html, documentName }: DownloadMenuProps) => {
  const filename = documentName.toLowerCase().replace(/\s+/g, '-');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="hero" size="lg" className="gap-2">
          <Download className="w-5 h-5" />
          Download
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Choose Format</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={() => downloadMarkdown(markdown, filename)}>
          <FileText className="w-4 h-4 mr-2" />
          Markdown (.md)
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={() => downloadText(markdown, filename)}>
          <FileType className="w-4 h-4 mr-2" />
          Plain Text (.txt)
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={() => downloadHtml(html, filename)}>
          <FileCode className="w-4 h-4 mr-2" />
          HTML (.html)
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={() => downloadDocx(markdown, documentName, filename)}>
          <File className="w-4 h-4 mr-2" />
          Word Document (.rtf)
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem onClick={() => downloadPdf(html)}>
          <Printer className="w-4 h-4 mr-2" />
          Print / Save as PDF
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
