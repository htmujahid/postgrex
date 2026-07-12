export const listEventTriggers = `
SELECT t.evtname AS name,
       t.evtevent AS event,
       pg_get_userbyid(t.evtowner) AS owner,
       n.nspname || '.' || p.proname AS "function",
       t.evttags::text[] AS tags,
       CASE t.evtenabled
         WHEN 'O' THEN 'enabled'
         WHEN 'D' THEN 'disabled'
         WHEN 'R' THEN 'replica'
         WHEN 'A' THEN 'always'
       END AS enabled
  FROM pg_event_trigger t
  JOIN pg_proc p ON p.oid = t.evtfoid
  JOIN pg_namespace n ON n.oid = p.pronamespace
 ORDER BY t.evtname
`

export const listEventTriggerFunctions = `
SELECT n.nspname || '.' || p.proname AS name
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
 WHERE p.prorettype = 'pg_catalog.event_trigger'::pg_catalog.regtype
 ORDER BY 1
`
