ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS default_payment_method text
  CHECK (default_payment_method IN ('Cash', 'Card', 'Transfer', 'POS', 'Other'));
