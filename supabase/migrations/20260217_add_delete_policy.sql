-- Add DELETE policy for authenticated admins to delete registrations
CREATE POLICY "Admins can delete registrations"
  ON public.registrations
  FOR DELETE
  USING (auth.role() = 'authenticated');
