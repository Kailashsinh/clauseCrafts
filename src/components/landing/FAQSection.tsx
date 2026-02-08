import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const faqs = [
  {
    question: 'Is the Privacy Policy Generator really free?',
    answer: 'Yes! PoliGen is completely free to use. No credit card, no signup required. Generate as many policies as you need.',
  },
  {
    question: 'Can I use the generated policies for commercial purposes?',
    answer: 'Absolutely. The policies you generate are yours to use for any purpose, including commercial websites, apps, and SaaS products.',
  },
  {
    question: 'Do I need a lawyer to review the generated policies?',
    answer: 'While our generator creates comprehensive policies based on your answers, we always recommend having a qualified legal professional review any legal document before publishing.',
  },
  {
    question: 'What makes PoliGen different from other generators?',
    answer: 'Every clause in your policy comes directly from a question you answered. No generic text is added. You see exactly which question generated each clause, giving you full transparency and control.',
  },
  {
    question: 'Can I edit the generated policy?',
    answer: 'Yes! The policy is provided in Markdown format which you can easily edit, copy, or convert to any format you need.',
  },
  {
    question: 'Which regulations are supported?',
    answer: 'Our questions are designed to help you create policies that address GDPR, CCPA, CalOPPA, and other major privacy regulations based on your specific data practices.',
  },
];

const FAQSection = () => {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-3xl">
        <div className="text-center mb-12 opacity-0 animate-fade-in">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
            PoliGen Generator FAQs
          </h2>
          <p className="text-muted-foreground text-lg">
            Answers to the most important questions about our Free Policy Generator.
          </p>
        </div>

        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="glass-card rounded-xl border-none px-6 opacity-0 animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s`, animationFillMode: 'forwards' }}
            >
              <AccordionTrigger className="text-left font-medium text-foreground hover:no-underline py-5">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-5">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default FAQSection;
