export const listOperators = `
SELECT n.nspname AS schema,
       o.oprname AS name,
       pg_get_userbyid(o.oprowner) AS owner,
       CASE WHEN o.oprleft = 0 THEN NULL ELSE format_type(o.oprleft, NULL) END AS "leftType",
       CASE WHEN o.oprright = 0 THEN NULL ELSE format_type(o.oprright, NULL) END AS "rightType",
       format_type(o.oprresult, NULL) AS "resultType",
       o.oprcode::regproc::text AS function
  FROM pg_operator o
  JOIN pg_namespace n ON n.oid = o.oprnamespace
 WHERE n.nspname = $1
 ORDER BY o.oprname
`
