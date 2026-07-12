export const listPublications = `
SELECT p.pubname AS name,
       pg_get_userbyid(p.pubowner) AS owner,
       p.puballtables AS "allTables",
       p.pubinsert AS inserts,
       p.pubupdate AS updates,
       p.pubdelete AS deletes,
       p.pubtruncate AS truncates,
       p.pubviaroot AS "viaPartitionRoot",
       CASE WHEN p.puballtables THEN '{}'::text[]
            ELSE ARRAY(SELECT t.schemaname || '.' || t.tablename
                         FROM pg_publication_tables t
                        WHERE t.pubname = p.pubname
                        ORDER BY 1)::text[]
       END AS tables,
       ARRAY(SELECT n.nspname
               FROM pg_publication_namespace pn
               JOIN pg_namespace n ON n.oid = pn.pnnspid
              WHERE pn.pnpubid = p.oid
              ORDER BY 1)::text[] AS schemas
  FROM pg_publication p
 ORDER BY p.pubname
`

export const listPublishableTables = `
SELECT n.nspname || '.' || c.relname AS name
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
 WHERE c.relkind IN ('r', 'p')
   AND n.nspname NOT LIKE 'pg\\_%'
   AND n.nspname <> 'information_schema'
 ORDER BY name
`

export const listUserSchemas = `
SELECT n.nspname AS name
  FROM pg_namespace n
 WHERE n.nspname NOT LIKE 'pg\\_%'
   AND n.nspname <> 'information_schema'
 ORDER BY n.nspname
`
