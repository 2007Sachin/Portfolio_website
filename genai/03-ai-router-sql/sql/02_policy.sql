-- Agree the review budget before looking at held-out performance.
-- Use validation only to set a 20% cap. Margin is a ranking score, not
-- a calibrated probability. Review includes rows with margin < threshold.
CREATE VIEW validation_thresholds AS
WITH grid AS (
  SELECT i::numeric / 100 AS threshold FROM generate_series(0,100) g(i)
),
scored AS (
  SELECT threshold, count(*) AS n,
    count(*) FILTER (WHERE margin < threshold) AS reviews,
    count(*) FILTER (WHERE actual <> predicted AND margin < threshold) AS errors_caught,
    count(*) FILTER (WHERE actual <> predicted) AS errors
  FROM grid CROSS JOIN predictions
  WHERE split = 'validation'
  GROUP BY threshold
)
SELECT *, reviews::numeric / n AS review_rate,
  errors_caught::numeric / NULLIF(errors,0) AS error_catch_rate
FROM scored;
CREATE VIEW selected_policy AS
SELECT * FROM validation_thresholds WHERE review_rate <= 0.20
ORDER BY errors_caught DESC, reviews ASC, threshold ASC LIMIT 1;

CREATE VIEW test_policy_summary AS
WITH tagged AS (
  SELECT p.*, p.margin < s.threshold AS reviewed
  FROM predictions p CROSS JOIN selected_policy s
  WHERE split = 'test'
), totals AS (
  SELECT count(*) AS n, count(*) FILTER (WHERE actual = predicted) AS correct,
    count(*) FILTER (WHERE reviewed) AS reviews,
    count(*) FILTER (WHERE reviewed AND actual <> predicted) AS errors_caught,
    count(*) FILTER (WHERE NOT reviewed AND actual <> predicted) AS errors_escaped
  FROM tagged
)
SELECT *, correct::numeric / n AS baseline_accuracy,
  reviews::numeric / n AS review_rate,
  errors_caught::numeric / NULLIF(n-correct,0) AS error_catch_rate,
  (n-reviews-errors_escaped)::numeric / NULLIF(n-reviews,0) AS auto_route_accuracy,
  (SELECT threshold FROM selected_policy) AS threshold
FROM totals;

CREATE VIEW confusion_pairs AS
SELECT actual, predicted, count(*) AS errors,
  count(*) FILTER (WHERE margin < (SELECT threshold FROM selected_policy)) AS flagged
FROM predictions WHERE split = 'test' AND actual <> predicted
GROUP BY actual,predicted;
