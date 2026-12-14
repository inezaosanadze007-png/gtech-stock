-- No longer needed: rates are typed in manually now, not fetched from
-- the National Bank of Georgia and cached by date. See CLAUDE.md
-- "Currency". The "last used rate" suggestion is computed live from the
-- transaction tables instead (see lib/exchange-rate/last-used-rate.ts).

drop table if exists exchange_rates;
