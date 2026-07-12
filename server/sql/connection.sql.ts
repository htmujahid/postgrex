export const ping = `SELECT 1`

export const connectionInfo = `
SELECT current_database() AS database,
       version() AS version
`
