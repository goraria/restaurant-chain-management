ALTER TABLE menu_collection
  ADD COLUMN IF NOT EXISTS template text NOT NULL DEFAULT 'classic'
    CONSTRAINT menu_collection_template CHECK (template IN ('classic','modern','minimal','premium','mobile')),
  ADD COLUMN IF NOT EXISTS layout text NOT NULL DEFAULT 'grid'
    CONSTRAINT menu_collection_layout CHECK (layout IN ('singleColumn','twoColumn','grid','categoryTabs'));
