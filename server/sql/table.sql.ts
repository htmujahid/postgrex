export const listTables = `
SELECT n.nspname AS schema,
       c.relname AS name,
       pg_get_userbyid(c.relowner) AS owner,
       CASE c.relkind WHEN 'r' THEN 'table' WHEN 'p' THEN 'partitioned' END AS kind,
       GREATEST(c.reltuples, 0)::bigint AS "rowEstimate",
       pg_size_pretty(pg_table_size(c.oid)) AS size,
       obj_description(c.oid, 'pg_class') AS comment
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE c.relkind IN ('r', 'p')
   AND n.nspname = $1
 ORDER BY c.relname
`

export const listTableColumns = `
SELECT a.attnum AS "position",
       a.attname AS name,
       format_type(a.atttypid, a.atttypmod) AS "dataType",
       NOT a.attnotnull AS nullable,
       pg_get_expr(ad.adbin, ad.adrelid) AS "default",
       a.attidentity <> '' AS "isIdentity",
       EXISTS (
         SELECT 1 FROM pg_constraint pk
          WHERE pk.conrelid = c.oid AND pk.contype = 'p' AND a.attnum = ANY (pk.conkey)
       ) AS "isPrimaryKey",
       EXISTS (
         SELECT 1 FROM pg_constraint uq
          WHERE uq.conrelid = c.oid AND uq.contype = 'u' AND a.attnum = ANY (uq.conkey)
       ) AS "isUnique",
       EXISTS (
         SELECT 1 FROM pg_constraint fk
          WHERE fk.conrelid = c.oid AND fk.contype = 'f' AND a.attnum = ANY (fk.conkey)
       ) AS "isForeignKey"
  FROM pg_attribute a
  JOIN pg_class c ON c.oid = a.attrelid
  JOIN pg_namespace n ON n.oid = c.relnamespace
  LEFT JOIN pg_attrdef ad ON ad.adrelid = c.oid AND ad.adnum = a.attnum
 WHERE n.nspname = $1
   AND c.relname = $2
   AND a.attnum > 0
   AND NOT a.attisdropped
 ORDER BY a.attnum
`

export const listColumnTypes = `
SELECT format_type(t.oid, NULL) AS name,
       CASE
         WHEN n.nspname = 'pg_catalog' THEN 'base'
         WHEN t.typtype = 'e' THEN 'enum'
         WHEN t.typtype = 'c' THEN 'composite'
         WHEN t.typtype = 'd' THEN 'domain'
         WHEN t.typtype IN ('r', 'm') THEN 'range'
         ELSE 'custom'
       END AS "group"
  FROM pg_type t
  JOIN pg_namespace n ON n.oid = t.typnamespace
  LEFT JOIN pg_class c ON c.oid = t.typrelid
 WHERE t.typname NOT LIKE '\\_%'
   AND (t.typtype IN ('b', 'e', 'd', 'r', 'm')
        OR (t.typtype = 'c' AND c.relkind = 'c'))
   AND (n.nspname = 'pg_catalog'
        OR (n.nspname NOT LIKE 'pg\\_%' AND n.nspname <> 'information_schema'))
 ORDER BY "group" <> 'base', name
`
