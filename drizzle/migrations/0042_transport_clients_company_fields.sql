ALTER TABLE public.transport_clients
  ADD COLUMN email text CHECK (email IS NULL OR char_length(email) <= 150),
  ADD COLUMN commercial_registration text CHECK (commercial_registration IS NULL OR char_length(commercial_registration) <= 30),
  ADD COLUMN driver_commission numeric NOT NULL DEFAULT 0 CHECK (driver_commission >= 0),
  ADD COLUMN delivery_commission numeric NOT NULL DEFAULT 0 CHECK (delivery_commission >= 0);