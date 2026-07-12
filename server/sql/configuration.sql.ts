export const listSettings = `
SELECT name,
       setting,
       unit,
       category,
       short_desc AS description,
       context,
       vartype,
       source,
       boot_val AS "bootValue",
       reset_val AS "resetValue",
       pending_restart AS "pendingRestart"
  FROM pg_settings
 ORDER BY category, name
`
