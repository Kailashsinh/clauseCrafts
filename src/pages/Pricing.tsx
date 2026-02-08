import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Feather,
  ArrowLeft,
  Check,
  Crown,
  Loader2,
  Zap,
  Shield,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { LegalDisclaimer } from '@/components/document/LegalDisclaimer';

type Plan = 'basic' | 'premium' | 'pro';

interface PlanConfig {
  id: Plan;
  name: string;
  price: string;
  period: string;
  altPrice?: string;
  features: string[];
  icon: React.ReactNode;
  highlight?: boolean;
}

const plans: PlanConfig[] = [
  {
    id: 'basic',
    name: 'Basic',
    price: 'Free',
    period: '',
    icon: <Shield className="w-6 h-6" />,
    features: [
      'Policy generation',
      'Manual technical scan',
      'Download documents (PDF, DOCX, HTML, Markdown, TXT)',
      'Maximum 1 domain',
      'Guest mode available',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '₹20',
    period: '/month',
    altPrice: '₹99/6 months',
    icon: <Crown className="w-6 h-6" />,
    highlight: true,
    features: [
      'All Basic features',
      'Multiple domains (up to 10)',
      'Scan history & timeline',
      'Automatic monitoring (simulated)',
      'Notification banner',
      'One-click regenerate policy',
    ],
  },
  {
    id: 'pro',
    name: 'Premium Pro',
    price: '₹199',
    period: '/year',
    icon: <Zap className="w-6 h-6" />,
    features: [
      'All Premium features',
      'Unlimited domains',
      'Priority scans (UI indication)',
      'Compliance report export',
      'Advanced analytics',
      'Priority support',
    ],
  },
];

const Pricing = () => {
  const navigate = useNavigate();
  const { user, profile, updatePlan } = useAuth();
  const [upgrading, setUpgrading] = useState<Plan | null>(null);

  const currentPlan = profile?.plan || 'basic';

  const handleUpgrade = async (plan: Plan) => {
    if (!user) {
      toast({
        title: 'Login Required',
        description: 'Please sign in to upgrade your plan.',
      });
      navigate('/login');
      return;
    }

    if (plan === currentPlan) return;

    setUpgrading(plan);

    // Simulate payment delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const { error } = await updatePlan(plan);
    setUpgrading(null);

    if (error) {
      toast({
        title: 'Upgrade Failed',
        description: 'Could not update your plan. Please try again.',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Plan Upgraded!',
        description: `You are now on the ${plans.find((p) => p.id === plan)?.name} plan.`,
      });
    }
  };

  return (
    <div className="min-h-screen gradient-bg-hero">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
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

      <main className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="text-center mb-16 opacity-0 animate-fade-in">
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
              Choose Your Plan
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Start free and upgrade as you grow. All plans include document generation and downloads.
            </p>
          </div>

          {/* Plans Grid */}
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan, index) => {
              const isCurrent = currentPlan === plan.id;
              const isUpgrade =
                (currentPlan === 'basic' && plan.id !== 'basic') ||
                (currentPlan === 'premium' && plan.id === 'pro');

              return (
                <div
                  key={plan.id}
                  className={`opacity-0 animate-fade-in-up stagger-${index + 1} relative`}
                >
                  {plan.highlight && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                      <Badge className="bg-primary text-primary-foreground px-3 py-1">
                        Most Popular
                      </Badge>
                    </div>
                  )}

                  <div
                    className={`glass-card rounded-2xl p-8 h-full flex flex-col ${
                      plan.highlight
                        ? 'border-2 border-primary shadow-glow'
                        : 'border border-border/50'
                    } ${isCurrent ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`}
                  >
                    {/* Plan Icon & Name */}
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 rounded-xl gradient-bg-primary flex items-center justify-center text-primary-foreground">
                        {plan.icon}
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-bold text-foreground">
                          {plan.name}
                        </h3>
                        {isCurrent && (
                          <Badge variant="outline" className="text-xs mt-0.5">
                            Current Plan
                          </Badge>
                        )}
                      </div>
                    </div>

                    {/* Price */}
                    <div className="mb-6">
                      <span className="font-display text-4xl font-bold text-foreground">
                        {plan.price}
                      </span>
                      {plan.period && (
                        <span className="text-muted-foreground">{plan.period}</span>
                      )}
                      {plan.altPrice && (
                        <p className="text-sm text-muted-foreground mt-1">
                          or {plan.altPrice}
                        </p>
                      )}
                    </div>

                    {/* Features */}
                    <ul className="space-y-3 mb-8 flex-1">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    {/* CTA */}
                    <Button
                      variant={plan.highlight ? 'hero' : 'outline'}
                      size="lg"
                      className="w-full"
                      disabled={isCurrent || upgrading !== null}
                      onClick={() => handleUpgrade(plan.id)}
                    >
                      {upgrading === plan.id ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : isCurrent ? (
                        'Current Plan'
                      ) : isUpgrade ? (
                        'Upgrade'
                      ) : (
                        'Downgrade'
                      )}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Note */}
          <div className="text-center mt-12 opacity-0 animate-fade-in stagger-5">
            <p className="text-sm text-muted-foreground">
              Payment is simulated for MVP. No real charges are made.
            </p>
          </div>

          <div className="mt-8">
            <LegalDisclaimer variant="inline" />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Pricing;
