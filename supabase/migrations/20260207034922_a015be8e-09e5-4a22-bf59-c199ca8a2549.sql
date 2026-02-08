
-- Create plan type
CREATE TYPE public.subscription_plan AS ENUM ('basic', 'premium', 'pro');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  plan subscription_plan NOT NULL DEFAULT 'basic',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Profiles RLS policies
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Create domains table
CREATE TABLE public.domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  domain_name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on domains
ALTER TABLE public.domains ENABLE ROW LEVEL SECURITY;

-- Domains RLS policies
CREATE POLICY "Users can view own domains"
  ON public.domains FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own domains"
  ON public.domains FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own domains"
  ON public.domains FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own domains"
  ON public.domains FOR DELETE
  USING (auth.uid() = user_id);

-- Create policies table
CREATE TABLE public.policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID NOT NULL REFERENCES public.domains(id) ON DELETE CASCADE,
  policy_type TEXT NOT NULL,
  content_html TEXT NOT NULL,
  content_markdown TEXT,
  clauses_json JSONB,
  answers_json JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on policies
ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;

-- Policies RLS: users can manage policies for their own domains
CREATE POLICY "Users can view own policies"
  ON public.policies FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.domains
      WHERE domains.id = policies.domain_id
      AND domains.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own policies"
  ON public.policies FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.domains
      WHERE domains.id = policies.domain_id
      AND domains.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own policies"
  ON public.policies FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.domains
      WHERE domains.id = policies.domain_id
      AND domains.user_id = auth.uid()
    )
  );

-- Create scans table
CREATE TABLE public.scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain_id UUID NOT NULL REFERENCES public.domains(id) ON DELETE CASCADE,
  snapshot_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  scan_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on scans
ALTER TABLE public.scans ENABLE ROW LEVEL SECURITY;

-- Scans RLS: users can manage scans for their own domains
CREATE POLICY "Users can view own scans"
  ON public.scans FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.domains
      WHERE domains.id = scans.domain_id
      AND domains.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own scans"
  ON public.scans FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.domains
      WHERE domains.id = scans.domain_id
      AND domains.user_id = auth.uid()
    )
  );

-- Create trigger to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, plan)
  VALUES (NEW.id, NEW.email, 'basic');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
