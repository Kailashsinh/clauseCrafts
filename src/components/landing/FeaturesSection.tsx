import { FileText, Zap, Shield, Download, Scan } from 'lucide-react';

const features = [
  {
    icon: FileText,
    title: 'Simple Questionnaire',
    description: 'Answer straightforward questions about your business and data practices.',
  },
  {
    icon: Zap,
    title: 'Instant Generation',
    description: 'Your policy is generated immediately based on your specific answers.',
  },
  {
    icon: Shield,
    title: 'Full Transparency',
    description: 'Every clause shows exactly which question generated it. No hidden text.',
  },
  {
    icon: Scan,
    title: 'Technical Scan',
    description: 'Compare your policy against your website\'s actual behavior.',
  },
  {
    icon: Download,
    title: 'Multiple Formats',
    description: 'Download in PDF, DOCX, HTML, Markdown, or plain text.',
  },
];

const FeaturesSection = () => {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16 opacity-0 animate-fade-in">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Why Choose ClauseCraft
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Generate legal documents with full transparency. Every clause traced to your answer.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className={`glass-card rounded-2xl p-6 text-center hover-lift opacity-0 animate-fade-in-up stagger-${index + 1}`}
            >
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <feature.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
