export const listRoles = `
SELECT r.rolname AS name,
       r.rolsuper AS superuser,
       r.rolcreatedb AS "createDb",
       r.rolcreaterole AS "createRole",
       r.rolinherit AS inherit,
       r.rolcanlogin AS login,
       r.rolreplication AS replication,
       r.rolbypassrls AS "bypassRls",
       r.rolconnlimit AS "connectionLimit",
       r.rolvaliduntil::text AS "validUntil",
       ARRAY(SELECT g.rolname
               FROM pg_auth_members m
               JOIN pg_roles g ON g.oid = m.roleid
              WHERE m.member = r.oid
              ORDER BY g.rolname)::text[] AS "memberOf",
       r.rolname = current_user AS "isCurrent"
  FROM pg_roles r
 WHERE r.rolname NOT LIKE 'pg\\_%'
 ORDER BY r.rolname
`

export const listRoleNames = `
SELECT rolname AS name
  FROM pg_roles
 ORDER BY rolname LIKE 'pg\\_%', rolname
`
