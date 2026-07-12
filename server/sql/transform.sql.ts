export const listTransforms = `
SELECT format_type(t.trftype, NULL) AS type,
       l.lanname AS language,
       CASE WHEN t.trffromsql = 0 THEN NULL
            ELSE t.trffromsql::regprocedure::text END AS "fromSql",
       CASE WHEN t.trftosql = 0 THEN NULL
            ELSE t.trftosql::regprocedure::text END AS "toSql"
  FROM pg_transform t
  JOIN pg_language l ON l.oid = t.trflang
 ORDER BY type, language
`

export const listTransformLanguages = `
SELECT lanname AS name
  FROM pg_language
 WHERE lanispl
 ORDER BY lanname
`
