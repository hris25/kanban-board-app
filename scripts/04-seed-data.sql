-- Insert sample users (these will be created through Supabase Auth)
-- This is just for reference - actual users will be created through the auth system

-- Insert sample board
INSERT INTO public.boards (id, title, description, created_by) 
VALUES (
  '550e8400-e29b-41d4-a716-446655440000',
  'Product Development',
  'Main board for tracking product development tasks',
  (SELECT id FROM public.profiles LIMIT 1)
) ON CONFLICT (id) DO NOTHING;

-- Insert sample columns
INSERT INTO public.columns (id, board_id, title, position) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440000', 'To Do', 0),
  ('550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440000', 'In Progress', 1),
  ('550e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440000', 'Review', 2),
  ('550e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440000', 'Done', 3)
ON CONFLICT (id) DO NOTHING;

-- Insert sample tasks
INSERT INTO public.tasks (id, column_id, title, description, priority, position, created_by) VALUES
  ('550e8400-e29b-41d4-a716-446655440010', '550e8400-e29b-41d4-a716-446655440001', 'Design new landing page', 'Create wireframes and mockups for the new landing page', 'high', 0, (SELECT id FROM public.profiles LIMIT 1)),
  ('550e8400-e29b-41d4-a716-446655440011', '550e8400-e29b-41d4-a716-446655440001', 'Set up authentication system', 'Implement user login and registration functionality', 'medium', 1, (SELECT id FROM public.profiles LIMIT 1)),
  ('550e8400-e29b-41d4-a716-446655440012', '550e8400-e29b-41d4-a716-446655440002', 'Develop API endpoints', 'Create REST API for user management', 'high', 0, (SELECT id FROM public.profiles LIMIT 1)),
  ('550e8400-e29b-41d4-a716-446655440013', '550e8400-e29b-41d4-a716-446655440003', 'Code review for payment system', 'Review and test the new payment integration', 'urgent', 0, (SELECT id FROM public.profiles LIMIT 1)),
  ('550e8400-e29b-41d4-a716-446655440014', '550e8400-e29b-41d4-a716-446655440004', 'Deploy to production', 'Deploy the latest version to production environment', 'low', 0, (SELECT id FROM public.profiles LIMIT 1))
ON CONFLICT (id) DO NOTHING;

-- Insert sample task tags
INSERT INTO public.task_tags (task_id, name, color) VALUES
  ('550e8400-e29b-41d4-a716-446655440010', 'Design', '#3b82f6'),
  ('550e8400-e29b-41d4-a716-446655440010', 'Frontend', '#10b981'),
  ('550e8400-e29b-41d4-a716-446655440011', 'Backend', '#f59e0b'),
  ('550e8400-e29b-41d4-a716-446655440011', 'Security', '#ef4444'),
  ('550e8400-e29b-41d4-a716-446655440012', 'API', '#8b5cf6'),
  ('550e8400-e29b-41d4-a716-446655440013', 'Payment', '#06b6d4'),
  ('550e8400-e29b-41d4-a716-446655440014', 'DevOps', '#84cc16')
ON CONFLICT DO NOTHING;
