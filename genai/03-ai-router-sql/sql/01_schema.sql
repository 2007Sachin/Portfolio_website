CREATE TABLE predictions (
  example_id TEXT PRIMARY KEY,
  split TEXT NOT NULL CHECK (split IN ('validation','test')),
  actual TEXT NOT NULL,
  predicted TEXT NOT NULL,
  runner_up TEXT NOT NULL CHECK (runner_up <> predicted),
  top_score NUMERIC NOT NULL CHECK (top_score BETWEEN 0 AND 1),
  margin NUMERIC NOT NULL CHECK (margin BETWEEN 0 AND top_score)
);
