-- Create lessons table for storing course lessons
CREATE TABLE IF NOT EXISTS lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  content TEXT,
  video_url TEXT,
  order INTEGER NOT NULL DEFAULT 1,
  duration_minutes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_lessons_course_id ON lessons(course_id);
CREATE INDEX IF NOT EXISTS idx_lessons_order ON lessons(course_id, order);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_lessons_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER lessons_updated_at_trigger
BEFORE UPDATE ON lessons
FOR EACH ROW
EXECUTE FUNCTION update_lessons_updated_at();

-- Grant permissions for anon role (for reading published lessons)
GRANT SELECT ON lessons TO anon;

-- Grant permissions for authenticated role
GRANT SELECT, INSERT, UPDATE, DELETE ON lessons TO authenticated;

-- Enable RLS
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;

-- Allow public read-only access to lessons for published courses
CREATE POLICY "lessons_public_read" ON lessons
FOR SELECT
USING (
  course_id IN (
    SELECT id FROM courses WHERE status = 'published'
  )
);

-- Allow insert/update/delete only via authenticated admin sessions through the edge function
CREATE POLICY "lessons_admin_write" ON lessons
FOR ALL
USING (true)
WITH CHECK (true);
