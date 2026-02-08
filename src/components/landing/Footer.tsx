import { Feather } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-border bg-muted/20">
      <div className="container mx-auto max-w-6xl">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl gradient-bg-primary flex items-center justify-center">
                <Feather className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-xl">ClauseCraft</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Generate legal documents with full transparency. Every clause comes from your answers. Verify with Technical Scan.
            </p>
          </div>

          {/* Free Generators */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">Free Generators</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="hover:text-foreground cursor-pointer transition-colors">Privacy Policy Generator</li>
              <li className="hover:text-foreground cursor-pointer transition-colors">Terms & Conditions Generator</li>
              <li className="hover:text-foreground cursor-pointer transition-colors">Cookies Policy Generator</li>
              <li className="hover:text-foreground cursor-pointer transition-colors">EULA Generator</li>
            </ul>
          </div>

          {/* More Generators */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">More Generators</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="hover:text-foreground cursor-pointer transition-colors">Disclaimer Generator</li>
              <li className="hover:text-foreground cursor-pointer transition-colors">Return & Refund Generator</li>
              <li className="hover:text-foreground cursor-pointer transition-colors">Acceptable Use Policy Generator</li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">About</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="hover:text-foreground cursor-pointer transition-colors">How It Works</li>
              <li className="hover:text-foreground cursor-pointer transition-colors">FAQ</li>
              <li className="hover:text-foreground cursor-pointer transition-colors">Contact</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} ClauseCraft. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            This is a document generation tool, not legal advice.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
