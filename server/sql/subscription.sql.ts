export const listSubscriptions = `
SELECT s.subname AS name,
       pg_get_userbyid(s.subowner) AS owner,
       s.subenabled AS enabled,
       s.subconninfo AS connection,
       s.subpublications::text[] AS publications,
       s.subslotname AS "slotName"
  FROM pg_subscription s
 WHERE s.subdbid = (SELECT oid FROM pg_database WHERE datname = current_database())
 ORDER BY s.subname
`
