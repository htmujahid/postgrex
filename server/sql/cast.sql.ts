export const listCasts = `
SELECT format_type(c.castsource, NULL) AS source,
       format_type(c.casttarget, NULL) AS target,
       CASE WHEN c.castfunc = 0 THEN NULL
            ELSE c.castfunc::regprocedure::text END AS function,
       CASE c.castmethod
            WHEN 'f' THEN 'function'
            WHEN 'b' THEN 'binary'
            WHEN 'i' THEN 'inout'
       END AS method,
       CASE c.castcontext
            WHEN 'e' THEN 'explicit'
            WHEN 'a' THEN 'assignment'
            WHEN 'i' THEN 'implicit'
       END AS context
  FROM pg_cast c
 WHERE c.oid >= 16384
 ORDER BY source, target
`
