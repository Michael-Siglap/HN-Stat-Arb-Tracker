-- Enable RLS on all tables (if not already enabled)
ALTER TABLE pairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE correlations ENABLE ROW LEVEL SECURITY;
ALTER TABLE positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE regimes ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
-- These policies allow anyone with the anon key to read data
-- Adjust these based on your security requirements

-- Pairs table policies
CREATE POLICY "Allow public read access to pairs"
ON pairs FOR SELECT
TO anon
USING (true);

-- Correlations table policies
CREATE POLICY "Allow public read access to correlations"
ON correlations FOR SELECT
TO anon
USING (true);

-- Positions table policies
CREATE POLICY "Allow public read access to positions"
ON positions FOR SELECT
TO anon
USING (true);

-- Regimes table policies
CREATE POLICY "Allow public read access to regimes"
ON regimes FOR SELECT
TO anon
USING (true);

-- If you want to allow authenticated users to insert/update/delete:
-- Uncomment and modify these policies as needed

/*
CREATE POLICY "Allow authenticated insert on pairs"
ON pairs FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Allow authenticated update on pairs"
ON pairs FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Allow authenticated delete on pairs"
ON pairs FOR DELETE
TO authenticated
USING (true);
*/
