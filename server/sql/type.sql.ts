export const listTypes = `
SELECT n.nspname AS schema,
       t.typname AS name,
       CASE t.typtype
         WHEN 'e' THEN 'enum'
         WHEN 'c' THEN 'composite'
         WHEN 'r' THEN 'range'
       END AS kind,
       pg_get_userbyid(t.typowner) AS owner,
       obj_description(t.oid, 'pg_type') AS comment,
       CASE WHEN t.typtype = 'e' THEN
         ARRAY(SELECT e.enumlabel
                 FROM pg_enum e
                WHERE e.enumtypid = t.oid
                ORDER BY e.enumsortorder)
       END::text[] AS labels,
       CASE WHEN t.typtype = 'c' THEN
         ARRAY(SELECT a.attname || ' ' || format_type(a.atttypid, a.atttypmod)
                 FROM pg_attribute a
                WHERE a.attrelid = t.typrelid
                  AND a.attnum > 0
                  AND NOT a.attisdropped
                ORDER BY a.attnum)
       END::text[] AS attributes,
       (SELECT format_type(r.rngsubtype, NULL)
          FROM pg_range r
         WHERE r.rngtypid = t.oid) AS subtype
  FROM pg_type t
  JOIN pg_namespace n ON n.oid = t.typnamespace
  LEFT JOIN pg_class c ON c.oid = t.typrelid
 WHERE t.typtype IN ('e', 'c', 'r')
   AND (t.typtype <> 'c' OR c.relkind = 'c')
   AND n.nspname = $1
 ORDER BY t.typname
`
