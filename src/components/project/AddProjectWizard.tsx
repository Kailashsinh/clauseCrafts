import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import {
  PRODUCT_TYPES,
  CATEGORIES_BY_PRODUCT,
  type ProductTypeId,
} from '@/data/productTypes';
import { Globe, Smartphone, Monitor, Puzzle, Code, Loader2, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe,
  Smartphone,
  Monitor,
  Puzzle,
  Code,
};

interface AddProjectWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const AddProjectWizard = ({ open, onOpenChange, onSuccess }: AddProjectWizardProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [urlOrAppName, setUrlOrAppName] = useState('');
  const [productType, setProductType] = useState<ProductTypeId | ''>('');
  const [category, setCategory] = useState('');

  const categories = productType ? CATEGORIES_BY_PRODUCT[productType as ProductTypeId] : [];
  const showCategory = productType && categories.length > 0;

  const progress = (step / 2) * 100;

  const handleStep1Next = () => {
    if (!projectName.trim() || !urlOrAppName.trim() || !productType) {
      toast({
        title: 'Complete all fields',
        description: 'Please fill in Project Name, URL/App Name, and Product Type.',
        variant: 'destructive',
      });
      return;
    }
    if (productType === 'website' && categories.length > 0 && !category) {
      toast({
        title: 'Select category',
        description: 'Please select a category for your website.',
        variant: 'destructive',
      });
      return;
    }
    setStep(2);
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);

    let displayName = urlOrAppName.trim();
    if (productType === 'website') {
      displayName = displayName
        .replace(/^https?:\/\//, '')
        .replace(/^www\./, '')
        .replace(/\/.*$/, '')
        .toLowerCase();
    }

    let result: { id: string } | null = null;

    const { data: fullData, error: fullError } = await (supabase.from('domains') as any)
      .insert({
        user_id: user.id,
        domain_name: displayName,
        project_name: projectName.trim(),
        product_type: productType || null,
        category: category || null,
      })
      .select('id')
      .single();

    if (fullError) {
      const isMissingColumns =
        fullError.code === '42703' ||
        fullError.message?.includes('project_name') ||
        fullError.message?.includes('product_type');

      if (isMissingColumns) {
        const { data: fallbackData, error: fallbackErr } = await (supabase.from('domains') as any)
          .insert({ user_id: user.id, domain_name: displayName })
          .select('id')
          .single();

        if (fallbackErr) {
          setSaving(false);
          toast({
            title: 'Error',
            description: fallbackErr.message || 'Run migrations in Supabase: Database → SQL Editor → paste migration',
            variant: 'destructive',
          });
          return;
        }
        result = fallbackData;
      } else {
        setSaving(false);
        toast({
          title: 'Error',
          description: fullError.message || 'Could not create project. Please try again.',
          variant: 'destructive',
        });
        return;
      }
    } else {
      result = fullData;
    }

    setSaving(false);

    if (result) {
      toast({ title: 'Project Created', description: `${projectName} has been added.` });
      onOpenChange(false);
      onSuccess?.();
      setStep(1);
      setProjectName('');
      setUrlOrAppName('');
      setProductType('');
      setCategory('');
      navigate(`/domain/${result.id}`);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setStep(1);
    setProjectName('');
    setUrlOrAppName('');
    setProductType('');
    setCategory('');
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display">Add New Project</DialogTitle>
          <DialogDescription>
            {step === 1 ? 'Enter your project details and select a product type.' : 'Review and save your project.'}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-6">
          <Progress value={progress} className="h-2" />

          {step === 1 && (
            <>
              <div>
                <Label htmlFor="project-name">Project Name</Label>
                <Input
                  id="project-name"
                  placeholder="My Website"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="mt-1.5 h-12"
                />
              </div>

              <div>
                <Label htmlFor="url-app">
                  {productType === 'website' ? 'Website URL' : productType ? 'App or API Name' : 'URL or App Name'}
                </Label>
                <Input
                  id="url-app"
                  placeholder={productType === 'website' ? 'example.com' : productType ? 'My App' : 'Enter URL or name'}
                  value={urlOrAppName}
                  onChange={(e) => setUrlOrAppName(e.target.value)}
                  className="mt-1.5 h-12"
                />
              </div>

              <div>
                <Label>Product Type</Label>
                <Select value={productType} onValueChange={(v) => { setProductType(v as ProductTypeId); setCategory(''); }}>
                  <SelectTrigger className="mt-1.5 h-12 bg-background">
                    <SelectValue placeholder="Select product type" />
                  </SelectTrigger>
                  <SelectContent>
                    {PRODUCT_TYPES.map((pt) => {
                      const Icon = ICON_MAP[pt.icon] || Globe;
                      return (
                        <SelectItem key={pt.id} value={pt.id}>
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4" />
                            {pt.name}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {showCategory && (
                <div>
                  <Label>Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="mt-1.5 h-12 bg-background">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </>
          )}

          {step === 2 && (
            <div className="space-y-3 rounded-xl border border-border/50 p-4 bg-muted/20">
              <p><span className="font-medium text-muted-foreground">Project Name:</span> {projectName}</p>
              <p><span className="font-medium text-muted-foreground">URL/App:</span> {urlOrAppName}</p>
              <p><span className="font-medium text-muted-foreground">Product Type:</span> {PRODUCT_TYPES.find((p) => p.id === productType)?.name ?? productType}</p>
              {category && (
                <p><span className="font-medium text-muted-foreground">Category:</span> {categories.find((c) => c.id === category)?.name ?? category}</p>
              )}
            </div>
          )}

          <div className="flex justify-between pt-4">
            {step === 1 ? (
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
            ) : (
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back
              </Button>
            )}
            {step === 1 ? (
              <Button type="button" variant="hero" onClick={handleStep1Next}>
                Next
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button type="button" variant="hero" onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Project'}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
