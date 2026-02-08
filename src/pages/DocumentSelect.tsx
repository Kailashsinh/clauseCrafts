import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { documentTypes } from '@/data/documentTypes';
import { useQuestionStore } from '@/store/questionStore';
import { useDocumentStore } from '@/store/documentStore';
import { LegalDisclaimer } from '@/components/document/LegalDisclaimer';
import { 
  ArrowLeft, 
  Shield, 
  FileText, 
  Cookie, 
  Code, 
  AlertTriangle, 
  RotateCcw, 
  CheckCircle,
  ArrowRight,
  Feather
} from 'lucide-react';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Shield,
  FileText,
  Cookie,
  Code,
  AlertTriangle,
  RotateCcw,
  CheckCircle,
};

const DocumentSelect = () => {
  const navigate = useNavigate();
  const { setCurrentDocument, clearAnswers } = useQuestionStore();
  const { clearDocument } = useDocumentStore();

  const handleSelectDocument = (documentId: string) => {
    clearAnswers();
    clearDocument();
    setCurrentDocument(documentId);
    navigate(`/generate/${documentId}`);
  };

  return (
    <div className="min-h-screen gradient-bg-hero pb-16 sm:pb-20 overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => navigate('/')}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl gradient-bg-primary flex items-center justify-center">
                  <Feather className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="font-display font-bold text-xl">ClauseCraft</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-24 sm:pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-6xl">
          {/* Header */}
          <div className="text-center mb-16 opacity-0 animate-fade-in">
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
              Select Your Document
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Choose the legal document you need to generate. Each document has its own set of questions tailored to your requirements.
            </p>
          </div>

          {/* Legal Disclaimer */}
          <div className="max-w-2xl mx-auto mb-12">
            <LegalDisclaimer variant="inline" />
          </div>

          {/* Document Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documentTypes.map((doc, index) => {
              const IconComponent = iconMap[doc.icon] || FileText;
              
              return (
                <div
                  key={doc.id}
                  className={`group cursor-pointer opacity-0 animate-fade-in-up stagger-${Math.min(index + 1, 7)}`}
                  onClick={() => handleSelectDocument(doc.id)}
                >
                  <div className="glass-card rounded-2xl p-8 h-full hover-lift border-2 border-transparent hover:border-primary/20 transition-all duration-300">
                    <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${doc.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-display text-xl font-semibold text-foreground mb-3">
                      {doc.name}
                    </h3>
                    <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
                      {doc.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {doc.questions.length} questions
                      </span>
                      <div className="flex items-center gap-2 text-primary font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                        Start
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Info */}
          <div className="mt-16 text-center opacity-0 animate-fade-in stagger-7">
            <p className="text-sm text-muted-foreground">
              All documents are generated based on your answers. No generic text is used.
            </p>
          </div>
        </div>
      </main>

      {/* Legal Disclaimer Banner */}
      <LegalDisclaimer variant="banner" />
    </div>
  );
};

export default DocumentSelect;
