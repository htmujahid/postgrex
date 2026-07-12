export const listLanguages = `
SELECT l.lanname AS name,
       pg_get_userbyid(l.lanowner) AS owner,
       l.lanpltrusted AS trusted,
       CASE WHEN l.lanplcallfoid = 0 THEN NULL
            ELSE l.lanplcallfoid::regproc::text END AS handler,
       CASE WHEN l.laninline = 0 THEN NULL
            ELSE l.laninline::regproc::text END AS "inlineHandler",
       CASE WHEN l.lanvalidator = 0 THEN NULL
            ELSE l.lanvalidator::regproc::text END AS validator,
       obj_description(l.oid, 'pg_language') AS comment,
       l.oid < 16384 AS "isSystem"
  FROM pg_language l
 ORDER BY l.lanname
`

export const listLanguageHandlers = `
SELECT n.nspname || '.' || p.proname AS name
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
 WHERE p.prorettype = 'pg_catalog.language_handler'::pg_catalog.regtype
 ORDER BY 1
`
