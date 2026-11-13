-- 0003_rate_limiting.sql
-- PostgreSQL-backed atomic contact rate limiting (zero public RLS access)

CREATE TABLE public.contact_rate_limits (
  identifier_hash TEXT PRIMARY KEY,
  attempt_count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_contact_rate_limits_expires_at ON public.contact_rate_limits(expires_at);

-- Enable RLS with NO public policies (accessible only via service_role / SECURITY DEFINER RPC)
ALTER TABLE public.contact_rate_limits ENABLE ROW LEVEL SECURITY;

-- Atomic rate-limit check + increment + expired cleanup
CREATE OR REPLACE FUNCTION public.check_contact_rate_limit(
  p_identifier_hash TEXT,
  p_max_attempts INTEGER DEFAULT 5,
  p_window_seconds INTEGER DEFAULT 3600
)
RETURNS TABLE (
  allowed BOOLEAN,
  remaining INTEGER,
  reset_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now TIMESTAMPTZ := timezone('utc', now());
  v_expires TIMESTAMPTZ := v_now + make_interval(secs => p_window_seconds);
  v_count INTEGER;
  v_reset TIMESTAMPTZ;
BEGIN
  -- Opportunistic cleanup of expired rate-limit records
  DELETE FROM public.contact_rate_limits
  WHERE expires_at <= v_now;

  -- Atomic upsert for the current window
  INSERT INTO public.contact_rate_limits (identifier_hash, attempt_count, window_start, expires_at)
  VALUES (p_identifier_hash, 1, v_now, v_expires)
  ON CONFLICT (identifier_hash) DO UPDATE
  SET
    attempt_count = CASE
      WHEN contact_rate_limits.expires_at <= v_now THEN 1
      ELSE contact_rate_limits.attempt_count + 1
    END,
    window_start = CASE
      WHEN contact_rate_limits.expires_at <= v_now THEN v_now
      ELSE contact_rate_limits.window_start
    END,
    expires_at = CASE
      WHEN contact_rate_limits.expires_at <= v_now THEN v_expires
      ELSE contact_rate_limits.expires_at
    END
  RETURNING attempt_count, expires_at INTO v_count, v_reset;

  allowed := v_count <= p_max_attempts;
  remaining := GREATEST(0, p_max_attempts - v_count);
  reset_at := v_reset;
  RETURN NEXT;
END;
$$;

REVOKE ALL ON FUNCTION public.check_contact_rate_limit(TEXT, INTEGER, INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_contact_rate_limit(TEXT, INTEGER, INTEGER) TO service_role;
