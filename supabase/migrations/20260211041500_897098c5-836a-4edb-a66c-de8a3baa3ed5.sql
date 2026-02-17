
-- Create registrations table
CREATE TABLE public.registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  instagram TEXT,
  email TEXT NOT NULL,
  vehicle TEXT,
  description TEXT,
  photos TEXT[] DEFAULT '{}',
  consent BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

-- Public insert policy (anyone can submit a registration)
CREATE POLICY "Anyone can submit registration"
  ON public.registrations
  FOR INSERT
  WITH CHECK (true);

-- Only authenticated admins can view registrations
CREATE POLICY "Admins can view registrations"
  ON public.registrations
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Only authenticated admins can update registrations
CREATE POLICY "Admins can update registrations"
  ON public.registrations
  FOR UPDATE
  USING (auth.role() = 'authenticated');

-- Create storage bucket for registration photos
INSERT INTO storage.buckets (id, name, public) VALUES ('registration-photos', 'registration-photos', true);

-- Public read access for photos
CREATE POLICY "Public photo access"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'registration-photos');

-- Anyone can upload photos
CREATE POLICY "Anyone can upload registration photos"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'registration-photos');
