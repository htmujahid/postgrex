export const listPolicies = `
SELECT p.schemaname AS schema,
       p.tablename AS "table",
       p.policyname AS name,
       p.permissive = 'PERMISSIVE' AS permissive,
       p.roles::text[] AS roles,
       p.cmd AS command,
       p.qual AS "using",
       p.with_check AS "withCheck"
  FROM pg_policies p
 WHERE p.schemaname = $1
 ORDER BY p.tablename, p.policyname
`

export const listPolicyTables = `
SELECT n.nspname || '.' || c.relname AS name
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE c.relkind IN ('r', 'p')
   AND n.nspname NOT LIKE 'pg\\_%'
   AND n.nspname <> 'information_schema'
 ORDER BY 1
`
