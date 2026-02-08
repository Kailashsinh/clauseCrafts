import { useNavigate } from 'react-router-dom';
import { 
  Shield, 
  FileText, 
  Cookie, 
  Scale, 
  AlertTriangle, 
  RotateCcw, 
  CheckCircle 
} from 'lucide-react';

const documents = [
  { 
    id: 'privacy-policy',
    name: 'Free Privacy Policy Generator', 
    icon: Shield,
    description: 'GDPR, CCPA, CalOPPA compliant'
  },
  { 
    id: 'terms-conditions',
    name: 'Free Terms and Conditions Generator', 
    icon: FileText,
    description: 'Protect your business legally'
  },
  { 
    id: 'cookies-policy',
    name: 'Free Cookies Policy Generator', 
    icon: Cookie,
    description: 'EU Cookie Law compliant'
  },
  { 
    id: 'eula',
    name: 'Free EULA Generator', 
    icon: Scale,
    description: 'End User License Agreements'
  },
  { 
    id: 'disclaimer',
    name: 'Free Disclaimer Generator', 
    icon: AlertTriangle,
    description: 'Limit your liability'
  },
  { 
    id: 'return-refund',
    name: 'Free Return & Refund Generator', 
    icon: RotateCcw,
    description: 'E-commerce ready policies'
  },
  { 
    id: 'acceptable-use',
    name: 'Free Acceptable Use Policy Generator', 
    icon: CheckCircle,
    description: 'Define permitted usage'
  },
];

const DocumentTypesSection = () => {
  const navigate = useNavigate();

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-12 opacity-0 animate-fade-in">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
            Make your site & app compliant in minutes
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Choose from our collection of legal document generators
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {documents.map((doc, index) => (
            <div
              key={doc.id}
              className={`group glass-card rounded-xl p-6 hover-lift cursor-pointer opacity-0 animate-scale-in stagger-${(index % 4) + 1}`}
              onClick={() => navigate(`/generate/${doc.id}`)}
            >
              <div className="flex flex-col items-center text-center gap-3">
                <div className="w-14 h-14 rounded-xl gradient-bg-primary flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <doc.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-medium text-foreground text-sm mb-1">
                    {doc.name}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {doc.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DocumentTypesSection;
