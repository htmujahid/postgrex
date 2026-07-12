export const listAggregates = `
SELECT n.nspname AS schema,
       p.proname AS name,
       pg_get_function_identity_arguments(p.oid) AS arguments,
       pg_get_userbyid(p.proowner) AS owner,
       a.aggtransfn::regproc::text AS "transitionFunction",
       format_type(a.aggtranstype, NULL) AS "stateType",
       NULLIF(a.aggfinalfn, 0)::regproc::text AS "finalFunction",
       a.agginitval AS "initialCondition"
  FROM pg_proc p
  JOIN pg_aggregate a ON a.aggfnoid = p.oid
  JOIN pg_namespace n ON n.oid = p.pronamespace
 WHERE p.prokind = 'a'
   AND n.nspname = $1
   AND NOT EXISTS (SELECT 1 FROM pg_depend d
                    WHERE d.objid = p.oid AND d.deptype = 'e')
 ORDER BY p.proname
`
