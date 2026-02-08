import { AlertTriangle } from 'lucide-react';

const DisclaimerSection = () => {
  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-4xl">
        <div className="glass-card rounded-2xl p-8 border-l-4 border-accent opacity-0 animate-fade-in">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
              <AlertTriangle className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">
                Important Disclaimer
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                PoliGen is a document generation tool and does not provide legal advice. The generated documents are templates based on your inputs and should be reviewed by a qualified legal professional before use. We recommend consulting with an attorney to ensure your documents meet your specific legal requirements.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DisclaimerSection;
