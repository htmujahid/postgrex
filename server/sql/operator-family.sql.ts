export const listOperatorFamilies = `
SELECT n.nspname AS schema,
       f.opfname AS name,
       am.amname AS method,
       pg_get_userbyid(f.opfowner) AS owner,
       (SELECT count(*) FROM pg_amop WHERE amopfamily = f.oid)::int AS operators,
       (SELECT count(*) FROM pg_amproc WHERE amprocfamily = f.oid)::int AS functions
  FROM pg_opfamily f
  JOIN pg_am am ON am.oid = f.opfmethod
  JOIN pg_namespace n ON n.oid = f.opfnamespace
 WHERE n.nspname = $1
 ORDER BY f.opfname
`
