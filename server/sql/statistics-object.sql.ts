export const listStatisticsObjects = `
SELECT n.nspname AS schema,
       s.stxname AS name,
       pg_get_userbyid(s.stxowner) AS owner,
       tn.nspname || '.' || c.relname AS "table",
       ARRAY(SELECT a.attname
               FROM pg_attribute a
              WHERE a.attrelid = s.stxrelid
                AND a.attnum = ANY (s.stxkeys)
              ORDER BY a.attnum)::text[] AS columns,
       ARRAY(SELECT CASE k WHEN 'd' THEN 'ndistinct'
                           WHEN 'f' THEN 'dependencies'
                           WHEN 'm' THEN 'mcv' END
               FROM unnest(s.stxkind) k
              WHERE k IN ('d', 'f', 'm'))::text[] AS kinds
  FROM pg_statistic_ext s
  JOIN pg_namespace n ON n.oid = s.stxnamespace
  JOIN pg_class c ON c.oid = s.stxrelid
  JOIN pg_namespace tn ON tn.oid = c.relnamespace
 WHERE n.nspname = $1
 ORDER BY s.stxname
`

export const listStatisticsTables = `
SELECT n.nspname || '.' || c.relname AS name
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE c.relkind IN ('r', 'p', 'f', 'm')
   AND n.nspname NOT LIKE 'pg\\_%'
   AND n.nspname <> 'information_schema'
 ORDER BY 1
`
