import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight, Feather } from 'lucide-react';

const platforms = [
  { name: 'Websites', icon: '🌐' },
  { name: 'iOS Apps', icon: '📱' },
  { name: 'Android Apps', icon: '🤖' },
  { name: 'SaaS', icon: '☁️' },
  { name: 'E-commerce', icon: '🛒' },
  { name: 'WordPress', icon: '📝' },
];

const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <section className="pt-28 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column - Content */}
          <div className="opacity-0 animate-fade-in">
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
              ClauseCraft Legal
              <br />
              <span className="gradient-text">Document Generator</span>
            </h1>
            <p className="text-lg text-muted-foreground mb-4">
              Generate legal policies with full transparency. Answer questions, and every clause in your document comes directly from your answers.
            </p>
            <p className="text-lg text-muted-foreground mb-8">
              Create Privacy Policies, Terms & Conditions, and more in under 5 minutes. Plus, verify your website with our Technical Scan.
            </p>

            {/* Platform badges */}
            <div className="mb-8">
              <p className="text-sm text-muted-foreground mb-3">Works with all platforms:</p>
              <div className="flex flex-wrap gap-3">
                {platforms.map((platform) => (
                  <div
                    key={platform.name}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-border/50 text-sm"
                  >
                    <span>{platform.icon}</span>
                    <span>{platform.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - CTA Card */}
          <div className="opacity-0 animate-fade-in stagger-2">
            <div className="glass-card rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 shadow-glow">
              <div className="text-center mb-6">
                <div className="w-16 h-16 rounded-2xl gradient-bg-primary flex items-center justify-center mx-auto mb-4">
                  <Feather className="w-8 h-8 text-primary-foreground" />
                </div>
                <h2 className="font-display text-2xl font-bold text-foreground mb-2">
                  Start Creating
                </h2>
                <p className="text-muted-foreground">
                  100% Free. No account required.
                </p>
              </div>

              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <span className="text-foreground">Answer simple questions</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <span className="text-foreground">Clauses generated from your answers only</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary text-xs">✓</span>
                  </div>
                  <span className="text-foreground">Technical Scan to verify your site</span>
                </div>
              </div>

              <Button 
                variant="hero" 
                size="xl" 
                className="w-full"
                onClick={() => navigate('/select')}
              >
                Start the Free Generator
                <ArrowRight className="w-5 h-5" />
              </Button>

              <p className="text-xs text-muted-foreground text-center mt-4">
                No credit card • No signup • Ready in minutes
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
