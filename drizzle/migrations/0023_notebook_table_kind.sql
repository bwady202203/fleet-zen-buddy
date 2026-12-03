ALTER TABLE public.personal_reminders ADD COLUMN kind text NOT NULL DEFAULT 'note';
ALTER TABLE public.personal_reminders ADD COLUMN table_rows jsonb NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.personal_reminders ADD CONSTRAINT personal_reminders_kind_check CHECK (kind IN ('note','table'));
ALTER TABLE public.personal_reminders ADD CONSTRAINT personal_reminders_table_rows_check CHECK (jsonb_typeof(table_rows) = 'array' AND jsonb_array_length(table_rows) <= 4);