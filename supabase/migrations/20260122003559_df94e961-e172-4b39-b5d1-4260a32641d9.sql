-- Fix function search path for update_updated_at_column
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Drop overly permissive policies and replace with more specific ones
DROP POLICY IF EXISTS "Public can insert appointments" ON public.appointments;
DROP POLICY IF EXISTS "Owners can manage professional services" ON public.professional_services;

-- Create more specific policy for appointments insert (anyone can book but must provide valid data)
CREATE POLICY "Anyone can create appointments for active establishments" ON public.appointments
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.establishments e
      WHERE e.id = establishment_id
      AND e.is_active = true
    )
  );

-- Create specific policies for professional_services management
CREATE POLICY "Owners can insert professional services" ON public.professional_services
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.professionals p
      WHERE p.id = professional_id
      AND public.is_establishment_owner(auth.uid(), p.establishment_id)
    )
  );

CREATE POLICY "Owners can update professional services" ON public.professional_services
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.professionals p
      WHERE p.id = professional_id
      AND public.is_establishment_owner(auth.uid(), p.establishment_id)
    )
  );

CREATE POLICY "Owners can delete professional services" ON public.professional_services
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.professionals p
      WHERE p.id = professional_id
      AND public.is_establishment_owner(auth.uid(), p.establishment_id)
    )
  );