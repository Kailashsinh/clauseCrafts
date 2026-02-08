import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Code, Copy, Check, Link2, FileCode, Layout } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface IntegrationSnippetsProps {
  documentName: string;
  documentPath?: string;
}

export const IntegrationSnippets = ({ 
  documentName, 
  documentPath = '/privacy-policy' 
}: IntegrationSnippetsProps) => {
  const [copied, setCopied] = useState<string | null>(null);

  const snippets = {
    link: `<a href="${documentPath}">${documentName}</a>`,
    footer: `<footer>
  <nav class="legal-links">
    <a href="${documentPath}">${documentName}</a>
    <a href="/terms">Terms of Service</a>
    <a href="/cookies">Cookie Policy</a>
  </nav>
  <p>© ${new Date().getFullYear()} Your Company. All rights reserved.</p>
</footer>`,
    react: `import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer>
      <nav className="legal-links">
        <Link to="${documentPath}">${documentName}</Link>
        <Link to="/terms">Terms of Service</Link>
      </nav>
    </footer>
  );
}`,
    nextjs: `import Link from 'next/link';

export function Footer() {
  return (
    <footer>
      <nav className="legal-links">
        <Link href="${documentPath}">${documentName}</Link>
        <Link href="/terms">Terms of Service</Link>
      </nav>
    </footer>
  );
}`,
  };

  const handleCopy = async (key: string, content: string) => {
    await navigator.clipboard.writeText(content);
    setCopied(key);
    toast({
      title: 'Copied!',
      description: 'Code snippet copied to clipboard.',
    });
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <Card className="border-border/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Code className="w-4 h-4 text-primary" />
          Embed This Policy
          <Badge variant="secondary" className="ml-auto text-xs">
            Developer
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="link" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-4">
            <TabsTrigger value="link" className="text-xs gap-1">
              <Link2 className="w-3 h-3" />
              Link
            </TabsTrigger>
            <TabsTrigger value="footer" className="text-xs gap-1">
              <Layout className="w-3 h-3" />
              Footer
            </TabsTrigger>
            <TabsTrigger value="react" className="text-xs gap-1">
              <FileCode className="w-3 h-3" />
              React
            </TabsTrigger>
            <TabsTrigger value="nextjs" className="text-xs gap-1">
              <FileCode className="w-3 h-3" />
              Next.js
            </TabsTrigger>
          </TabsList>

          {Object.entries(snippets).map(([key, code]) => (
            <TabsContent key={key} value={key}>
              <div className="relative">
                <pre className="p-4 rounded-lg bg-muted/50 border border-border overflow-x-auto text-xs">
                  <code className="text-foreground">{code}</code>
                </pre>
                <Button
                  size="sm"
                  variant="secondary"
                  className="absolute top-2 right-2 gap-1"
                  onClick={() => handleCopy(key, code)}
                >
                  {copied === key ? (
                    <>
                      <Check className="w-3 h-3" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
            </TabsContent>
          ))}
        </Tabs>

        <p className="text-xs text-muted-foreground mt-4">
          Add this snippet to your website to link to your {documentName}.
        </p>
      </CardContent>
    </Card>
  );
};
