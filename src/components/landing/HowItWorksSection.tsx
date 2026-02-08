import { FileText, MessageSquare, Scan, Download } from 'lucide-react';

const steps = [
  {
    number: '1',
    title: 'Choose Document Type',
    description: 'Choose from 7 legal document types including Privacy Policy, Terms & Conditions, EULA, and more.',
    icon: FileText,
  },
  {
    number: '2',
    title: 'Answer Questions',
    description: 'Answer simple questions about your data practices. Each answer maps to a specific clause.',
    icon: MessageSquare,
  },
  {
    number: '3',
    title: 'Run Technical Scan',
    description: 'Optionally scan your website to compare detected features against your policy clauses.',
    icon: Scan,
  },
  {
    number: '4',
    title: 'Download & Deploy',
    description: 'Download in multiple formats (PDF, DOCX, HTML, Markdown) and deploy to your website.',
    icon: Download,
  },
];

const HowItWorksSection = () => {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-16 opacity-0 animate-fade-in">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
            How ClauseCraft Works
          </h2>
          <p className="text-muted-foreground text-lg">
            Generate legal documents with full transparency in 4 simple steps
          </p>
        </div>

        <div className="relative">
          {/* Connection line */}
          <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-border -translate-y-1/2 z-0" />

          <div className="grid md:grid-cols-4 gap-6 relative z-10">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className={`text-center opacity-0 animate-fade-in-up stagger-${index + 1}`}
              >
                <div className="relative inline-block mb-6">
                  <div className="w-20 h-20 rounded-2xl gradient-bg-primary flex items-center justify-center mx-auto shadow-glow">
                    <step.icon className="w-10 h-10 text-primary-foreground" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-bold text-sm">
                    {step.number}
                  </div>
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                  {step.title}
                </h3>
                <p className="text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
