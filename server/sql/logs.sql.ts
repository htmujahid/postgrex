export const currentLogFile = `
SELECT pg_current_logfile() AS path
`

export const tailLogFile = `
SELECT pg_read_file(
         $1,
         greatest((pg_stat_file($1)).size - $2, 0),
         least((pg_stat_file($1)).size, $2)
       ) AS content
`
