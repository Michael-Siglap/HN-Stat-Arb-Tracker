-- Enable RLS on all tables (if not already enabled)
ALTER TABLE public.hn_stat_arb_pairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hn_stat_arb_positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hn_correlations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hn_regimes_1h ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
-- These policies allow anyone with the anon key to read data
-- Adjust these based on your security requirements

-- Pairs table policies
CREATE POLICY "Allow public read access to hn_stat_arb_pairs"
ON public.hn_stat_arb_pairs FOR SELECT
TO anon, authenticated
USING (true);

-- Positions table policies
CREATE POLICY "Allow public read access to hn_stat_arb_positions"
ON public.hn_stat_arb_positions FOR SELECT
TO anon, authenticated
USING (true);

-- Correlations table policies
CREATE POLICY "Allow public read access to hn_correlations"
ON public.hn_correlations FOR SELECT
TO anon, authenticated
USING (true);

-- Regimes table policies
CREATE POLICY "Allow public read access to hn_regimes_1h"
ON public.hn_regimes_1h FOR SELECT
TO anon, authenticated
USING (true);

-- If you want to allow authenticated users to insert/update/delete:
-- Uncomment and modify these policies as needed

/*
CREATE POLICY "Allow authenticated insert on hn_stat_arb_pairs"
ON public.hn_stat_arb_pairs FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Allow authenticated update on hn_stat_arb_pairs"
ON public.hn_stat_arb_pairs FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Allow authenticated delete on hn_stat_arb_pairs"
ON public.hn_stat_arb_pairs FOR DELETE
TO authenticated
USING (true);
*/
