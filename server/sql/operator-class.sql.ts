export const listOperatorClasses = `
SELECT n.nspname AS schema,
       oc.opcname AS name,
       am.amname AS method,
       format_type(oc.opcintype, NULL) AS "inputType",
       oc.opcdefault AS "isDefault",
       f.opfname AS family,
       pg_get_userbyid(oc.opcowner) AS owner
  FROM pg_opclass oc
  JOIN pg_am am ON am.oid = oc.opcmethod
  JOIN pg_namespace n ON n.oid = oc.opcnamespace
  JOIN pg_opfamily f ON f.oid = oc.opcfamily
 WHERE n.nspname = $1
 ORDER BY oc.opcname
`

export const listIndexMethods = `
SELECT amname AS name
  FROM pg_am
 WHERE amtype = 'i'
 ORDER BY amname
`
