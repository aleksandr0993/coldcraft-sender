-- ColdCraft MVP Schema
-- Research-first cold email copilot

-- Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  company_name text,
  default_sender_name text,
  default_sender_email text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Offers
CREATE TABLE IF NOT EXISTS offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  target_persona text,
  pain_points text,
  value_prop text,
  proof_points text,
  call_to_action text,
  language text DEFAULT 'English',
  tone text DEFAULT 'concise',
  created_at timestamptz DEFAULT now()
);

-- Leads
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  linkedin_url text,
  full_name text,
  title text,
  company_name text,
  company_domain text,
  email text,
  pasted_profile_text text,
  source text DEFAULT 'manual',
  status text DEFAULT 'new',
  created_at timestamptz DEFAULT now()
);

-- Research items
CREATE TABLE IF NOT EXISTS research_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  source_type text,
  source_url text,
  claim text NOT NULL,
  confidence numeric,
  used_in_email boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Email generations
CREATE TABLE IF NOT EXISTS email_generations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lead_id uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  offer_id uuid REFERENCES offers(id),
  variant_type text,
  subject text,
  body text,
  personalization_notes text,
  quality_score int,
  risk_flags jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

-- Sends
CREATE TABLE IF NOT EXISTS sends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email_generation_id uuid REFERENCES email_generations(id),
  recipient_email text,
  resend_message_id text,
  status text,
  sent_at timestamptz
);

-- Unsubscribes
CREATE TABLE IF NOT EXISTS unsubscribes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recipient_email text NOT NULL,
  reason text,
  created_at timestamptz DEFAULT now()
);

-- API logs
CREATE TABLE IF NOT EXISTS api_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  provider text,
  endpoint text,
  status text,
  cost_estimate numeric,
  created_at timestamptz DEFAULT now()
);

-- Lead research cards (store latest research summary per lead)
CREATE TABLE IF NOT EXISTS lead_research_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  summary text,
  role_context text,
  company_context text,
  likely_pain_points jsonb DEFAULT '[]',
  safe_personalization_angles jsonb DEFAULT '[]',
  risky_or_unverified_claims jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_offers_user_id ON offers(user_id);
CREATE INDEX IF NOT EXISTS idx_leads_user_id ON leads(user_id);
CREATE INDEX IF NOT EXISTS idx_research_items_lead_id ON research_items(lead_id);
CREATE INDEX IF NOT EXISTS idx_email_generations_lead_id ON email_generations(lead_id);
CREATE INDEX IF NOT EXISTS idx_email_generations_user_id ON email_generations(user_id);
CREATE INDEX IF NOT EXISTS idx_sends_user_id ON sends(user_id);
CREATE INDEX IF NOT EXISTS idx_unsubscribes_user_id ON unsubscribes(user_id);
CREATE INDEX IF NOT EXISTS idx_unsubscribes_recipient ON unsubscribes(user_id, recipient_email);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE research_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE sends ENABLE ROW LEVEL SECURITY;
ALTER TABLE unsubscribes ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_research_cards ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = user_id);

-- Offers policies
CREATE POLICY "Users can view own offers" ON offers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own offers" ON offers FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own offers" ON offers FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own offers" ON offers FOR DELETE USING (auth.uid() = user_id);

-- Leads policies
CREATE POLICY "Users can view own leads" ON leads FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own leads" ON leads FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own leads" ON leads FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own leads" ON leads FOR DELETE USING (auth.uid() = user_id);

-- Research items policies (via lead ownership)
CREATE POLICY "Users can view own research items" ON research_items FOR SELECT
  USING (EXISTS (SELECT 1 FROM leads WHERE leads.id = research_items.lead_id AND leads.user_id = auth.uid()));
CREATE POLICY "Users can insert own research items" ON research_items FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM leads WHERE leads.id = research_items.lead_id AND leads.user_id = auth.uid()));
CREATE POLICY "Users can update own research items" ON research_items FOR UPDATE
  USING (EXISTS (SELECT 1 FROM leads WHERE leads.id = research_items.lead_id AND leads.user_id = auth.uid()));
CREATE POLICY "Users can delete own research items" ON research_items FOR DELETE
  USING (EXISTS (SELECT 1 FROM leads WHERE leads.id = research_items.lead_id AND leads.user_id = auth.uid()));

-- Email generations policies
CREATE POLICY "Users can view own email generations" ON email_generations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own email generations" ON email_generations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own email generations" ON email_generations FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own email generations" ON email_generations FOR DELETE USING (auth.uid() = user_id);

-- Sends policies
CREATE POLICY "Users can view own sends" ON sends FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own sends" ON sends FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Unsubscribes policies
CREATE POLICY "Users can view own unsubscribes" ON unsubscribes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own unsubscribes" ON unsubscribes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own unsubscribes" ON unsubscribes FOR DELETE USING (auth.uid() = user_id);

-- API logs policies
CREATE POLICY "Users can view own api logs" ON api_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own api logs" ON api_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Lead research cards policies
CREATE POLICY "Users can view own research cards" ON lead_research_cards FOR SELECT
  USING (EXISTS (SELECT 1 FROM leads WHERE leads.id = lead_research_cards.lead_id AND leads.user_id = auth.uid()));
CREATE POLICY "Users can insert own research cards" ON lead_research_cards FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM leads WHERE leads.id = lead_research_cards.lead_id AND leads.user_id = auth.uid()));
CREATE POLICY "Users can update own research cards" ON lead_research_cards FOR UPDATE
  USING (EXISTS (SELECT 1 FROM leads WHERE leads.id = lead_research_cards.lead_id AND leads.user_id = auth.uid()));
CREATE POLICY "Users can delete own research cards" ON lead_research_cards FOR DELETE
  USING (EXISTS (SELECT 1 FROM leads WHERE leads.id = lead_research_cards.lead_id AND leads.user_id = auth.uid()));

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
