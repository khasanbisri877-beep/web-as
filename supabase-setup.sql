-- ============================================
-- PURCHASE LOG DATABASE SETUP
-- ============================================
-- Run this script in Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- CREATE TABLES
-- ============================================

-- Projects Table
CREATE TABLE IF NOT EXISTS public.projects (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Purchases Table
CREATE TABLE IF NOT EXISTS public.purchases (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    nama_barang TEXT NOT NULL,
    jumlah INTEGER NOT NULL CHECK (jumlah > 0),
    harga NUMERIC NOT NULL CHECK (harga >= 0),
    foto_url TEXT NOT NULL,
    tanggal DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ============================================
-- CREATE INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_projects_user_id ON public.projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_name ON public.projects(name);

CREATE INDEX IF NOT EXISTS idx_purchases_user_id ON public.purchases(user_id);
CREATE INDEX IF NOT EXISTS idx_purchases_project_id ON public.purchases(project_id);
CREATE INDEX IF NOT EXISTS idx_purchases_tanggal ON public.purchases(tanggal);
CREATE INDEX IF NOT EXISTS idx_purchases_nama_barang ON public.purchases(nama_barang);

-- ============================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES FOR PROJECTS TABLE
-- ============================================

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view their own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can create their own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can update their own projects" ON public.projects;
DROP POLICY IF EXISTS "Users can delete their own projects" ON public.projects;

-- SELECT: Users can only view their own projects
CREATE POLICY "Users can view their own projects"
    ON public.projects
    FOR SELECT
    USING (auth.uid() = user_id);

-- INSERT: Users can only create projects for themselves
CREATE POLICY "Users can create their own projects"
    ON public.projects
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- UPDATE: Users can only update their own projects
CREATE POLICY "Users can update their own projects"
    ON public.projects
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- DELETE: Users can only delete their own projects
CREATE POLICY "Users can delete their own projects"
    ON public.projects
    FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================
-- RLS POLICIES FOR PURCHASES TABLE
-- ============================================

-- Drop existing policies if any
DROP POLICY IF EXISTS "Users can view their own purchases" ON public.purchases;
DROP POLICY IF EXISTS "Users can create their own purchases" ON public.purchases;
DROP POLICY IF EXISTS "Users can update their own purchases" ON public.purchases;
DROP POLICY IF EXISTS "Users can delete their own purchases" ON public.purchases;

-- SELECT: Users can only view their own purchases
CREATE POLICY "Users can view their own purchases"
    ON public.purchases
    FOR SELECT
    USING (auth.uid() = user_id);

-- INSERT: Users can only create purchases for themselves
CREATE POLICY "Users can create their own purchases"
    ON public.purchases
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- UPDATE: Users can only update their own purchases
CREATE POLICY "Users can update their own purchases"
    ON public.purchases
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- DELETE: Users can only delete their own purchases
CREATE POLICY "Users can delete their own purchases"
    ON public.purchases
    FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================
-- FUNCTIONS FOR ANALYTICS (OPTIONAL)
-- ============================================

-- Function to get daily summary
CREATE OR REPLACE FUNCTION get_daily_summary(
    p_user_id UUID,
    p_date DATE
)
RETURNS TABLE (
    total_items BIGINT,
    total_spent NUMERIC,
    purchase_count BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        COALESCE(SUM(jumlah), 0)::BIGINT as total_items,
        COALESCE(SUM(jumlah * harga), 0) as total_spent,
        COUNT(*)::BIGINT as purchase_count
    FROM public.purchases
    WHERE user_id = p_user_id
    AND tanggal = p_date;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get project breakdown
CREATE OR REPLACE FUNCTION get_project_breakdown(
    p_user_id UUID,
    p_date DATE
)
RETURNS TABLE (
    project_id UUID,
    project_name TEXT,
    total_items BIGINT,
    total_spent NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        pr.id as project_id,
        pr.name as project_name,
        COALESCE(SUM(pu.jumlah), 0)::BIGINT as total_items,
        COALESCE(SUM(pu.jumlah * pu.harga), 0) as total_spent
    FROM public.projects pr
    LEFT JOIN public.purchases pu ON pr.id = pu.project_id AND pu.tanggal = p_date
    WHERE pr.user_id = p_user_id
    GROUP BY pr.id, pr.name
    HAVING COUNT(pu.id) > 0
    ORDER BY total_spent DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- GRANT PERMISSIONS
-- ============================================

-- Grant usage on schema
GRANT USAGE ON SCHEMA public TO authenticated;

-- Grant permissions on tables
GRANT ALL ON public.projects TO authenticated;
GRANT ALL ON public.purchases TO authenticated;

-- Grant permissions on functions
GRANT EXECUTE ON FUNCTION get_daily_summary TO authenticated;
GRANT EXECUTE ON FUNCTION get_project_breakdown TO authenticated;

-- ============================================
-- SAMPLE DATA (OPTIONAL - FOR TESTING)
-- ============================================

-- Uncomment below to insert sample data
-- Note: Replace 'YOUR_USER_ID' with actual user UUID after registration

/*
-- Insert sample project
INSERT INTO public.projects (user_id, name)
VALUES ('YOUR_USER_ID', 'House Renovation');

-- Get the project ID
-- Then insert sample purchase
INSERT INTO public.purchases (user_id, project_id, nama_barang, jumlah, harga, foto_url, tanggal)
VALUES (
    'YOUR_USER_ID',
    'PROJECT_ID_HERE',
    'Cement',
    10,
    85000,
    'https://via.placeholder.com/400',
    CURRENT_DATE
);
*/

-- ============================================
-- SETUP COMPLETE
-- ============================================
-- Next steps:
-- 1. Go to Storage and create 'purchase-photos' bucket (make it public)
-- 2. Set up storage policies (see README.md)
-- 3. Enable Google OAuth if needed (Authentication > Providers)
-- 4. Update .env.local with your Supabase credentials
-- ============================================
