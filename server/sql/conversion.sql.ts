export const listConversions = `
SELECT n.nspname AS schema,
       c.conname AS name,
       pg_get_userbyid(c.conowner) AS owner,
       pg_encoding_to_char(c.conforencoding) AS "forEncoding",
       pg_encoding_to_char(c.contoencoding) AS "toEncoding",
       c.conproc::regproc::text AS function,
       c.condefault AS "isDefault"
  FROM pg_conversion c
  JOIN pg_namespace n ON n.oid = c.connamespace
 WHERE n.nspname = $1
 ORDER BY c.conname
`
