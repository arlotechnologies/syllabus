CREATE TABLE IF NOT EXISTS startup_alerts (
  email text PRIMARY KEY,
  preferences text,
  confirmation text UNIQUE,
  expires bigint,
  pending text,
  unsubscribe text UNIQUE,
  confirmed_at bigint,
  requested_at bigint,
  consent_version text,
  last_day text,
  lease bigint NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS startup_alert_sent (
  email text REFERENCES startup_alerts(email) ON DELETE CASCADE,
  job text NOT NULL,
  PRIMARY KEY(email, job)
);
