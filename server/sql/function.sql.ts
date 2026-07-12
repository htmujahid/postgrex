export const listFunctions = `
SELECT n.nspname AS schema,
       p.proname AS name,
       pg_get_function_identity_arguments(p.oid) AS arguments,
       pg_get_function_result(p.oid) AS returns,
       l.lanname AS language,
       pg_get_userbyid(p.proowner) AS owner,
       CASE p.provolatile
         WHEN 'i' THEN 'immutable'
         WHEN 's' THEN 'stable'
         WHEN 'v' THEN 'volatile'
       END AS volatility,
       p.prosecdef AS "securityDefiner",
       pg_get_functiondef(p.oid) AS definition
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  JOIN pg_language l ON l.oid = p.prolang
 WHERE p.prokind = 'f'
   AND n.nspname = $1
   AND NOT EXISTS (SELECT 1 FROM pg_depend d
                    WHERE d.objid = p.oid AND d.deptype = 'e')
 ORDER BY p.proname
`

export const listFunctionLanguages = `
SELECT lanname AS name
  FROM pg_language
 WHERE lanname NOT IN ('internal', 'c')
 ORDER BY lanname
`
