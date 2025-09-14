-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.board_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_watchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Boards policies
CREATE POLICY "Users can view boards they are members of" ON public.boards
  FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM public.board_members WHERE board_id = boards.id
    ) OR created_by = auth.uid()
  );

CREATE POLICY "Users can create boards" ON public.boards
  FOR INSERT WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Board admins can update boards" ON public.boards
  FOR UPDATE USING (
    auth.uid() IN (
      SELECT user_id FROM public.board_members 
      WHERE board_id = boards.id AND role = 'admin'
    ) OR created_by = auth.uid()
  );

CREATE POLICY "Board admins can delete boards" ON public.boards
  FOR DELETE USING (
    auth.uid() IN (
      SELECT user_id FROM public.board_members 
      WHERE board_id = boards.id AND role = 'admin'
    ) OR created_by = auth.uid()
  );

-- Board members policies
CREATE POLICY "Users can view board members of boards they belong to" ON public.board_members
  FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM public.board_members bm2 WHERE bm2.board_id = board_members.board_id
    )
  );

CREATE POLICY "Board admins can manage board members" ON public.board_members
  FOR ALL USING (
    auth.uid() IN (
      SELECT user_id FROM public.board_members 
      WHERE board_id = board_members.board_id AND role = 'admin'
    )
  );

-- Columns policies
CREATE POLICY "Users can view columns of boards they belong to" ON public.columns
  FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM public.board_members WHERE board_id = columns.board_id
    )
  );

CREATE POLICY "Board members can manage columns" ON public.columns
  FOR ALL USING (
    auth.uid() IN (
      SELECT user_id FROM public.board_members 
      WHERE board_id = columns.board_id AND role IN ('admin', 'member')
    )
  );

-- Tasks policies
CREATE POLICY "Users can view tasks of boards they belong to" ON public.tasks
  FOR SELECT USING (
    auth.uid() IN (
      SELECT bm.user_id FROM public.board_members bm
      JOIN public.columns c ON c.board_id = bm.board_id
      WHERE c.id = tasks.column_id
    )
  );

CREATE POLICY "Board members can manage tasks" ON public.tasks
  FOR ALL USING (
    auth.uid() IN (
      SELECT bm.user_id FROM public.board_members bm
      JOIN public.columns c ON c.board_id = bm.board_id
      WHERE c.id = tasks.column_id AND bm.role IN ('admin', 'member')
    )
  );

-- Task tags policies
CREATE POLICY "Users can view task tags of accessible tasks" ON public.task_tags
  FOR SELECT USING (
    auth.uid() IN (
      SELECT bm.user_id FROM public.board_members bm
      JOIN public.columns c ON c.board_id = bm.board_id
      JOIN public.tasks t ON t.column_id = c.id
      WHERE t.id = task_tags.task_id
    )
  );

CREATE POLICY "Board members can manage task tags" ON public.task_tags
  FOR ALL USING (
    auth.uid() IN (
      SELECT bm.user_id FROM public.board_members bm
      JOIN public.columns c ON c.board_id = bm.board_id
      JOIN public.tasks t ON t.column_id = c.id
      WHERE t.id = task_tags.task_id AND bm.role IN ('admin', 'member')
    )
  );

-- Task comments policies
CREATE POLICY "Users can view comments of accessible tasks" ON public.task_comments
  FOR SELECT USING (
    auth.uid() IN (
      SELECT bm.user_id FROM public.board_members bm
      JOIN public.columns c ON c.board_id = bm.board_id
      JOIN public.tasks t ON t.column_id = c.id
      WHERE t.id = task_comments.task_id
    )
  );

CREATE POLICY "Board members can create comments" ON public.task_comments
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    auth.uid() IN (
      SELECT bm.user_id FROM public.board_members bm
      JOIN public.columns c ON c.board_id = bm.board_id
      JOIN public.tasks t ON t.column_id = c.id
      WHERE t.id = task_comments.task_id AND bm.role IN ('admin', 'member')
    )
  );

CREATE POLICY "Users can update own comments" ON public.task_comments
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments" ON public.task_comments
  FOR DELETE USING (auth.uid() = user_id);

-- Task attachments policies
CREATE POLICY "Users can view attachments of accessible tasks" ON public.task_attachments
  FOR SELECT USING (
    auth.uid() IN (
      SELECT bm.user_id FROM public.board_members bm
      JOIN public.columns c ON c.board_id = bm.board_id
      JOIN public.tasks t ON t.column_id = c.id
      WHERE t.id = task_attachments.task_id
    )
  );

CREATE POLICY "Board members can upload attachments" ON public.task_attachments
  FOR INSERT WITH CHECK (
    auth.uid() = uploaded_by AND
    auth.uid() IN (
      SELECT bm.user_id FROM public.board_members bm
      JOIN public.columns c ON c.board_id = bm.board_id
      JOIN public.tasks t ON t.column_id = c.id
      WHERE t.id = task_attachments.task_id AND bm.role IN ('admin', 'member')
    )
  );

-- Task watchers policies
CREATE POLICY "Users can view watchers of accessible tasks" ON public.task_watchers
  FOR SELECT USING (
    auth.uid() IN (
      SELECT bm.user_id FROM public.board_members bm
      JOIN public.columns c ON c.board_id = bm.board_id
      JOIN public.tasks t ON t.column_id = c.id
      WHERE t.id = task_watchers.task_id
    )
  );

CREATE POLICY "Users can manage their own watching status" ON public.task_watchers
  FOR ALL USING (auth.uid() = user_id);

-- Activities policies
CREATE POLICY "Users can view activities of boards they belong to" ON public.activities
  FOR SELECT USING (
    auth.uid() IN (
      SELECT user_id FROM public.board_members WHERE board_id = activities.board_id
    )
  );

CREATE POLICY "Board members can create activities" ON public.activities
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    auth.uid() IN (
      SELECT user_id FROM public.board_members WHERE board_id = activities.board_id
    )
  );

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications" ON public.notifications
  FOR INSERT WITH CHECK (true);
