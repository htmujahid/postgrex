type MetaCommand = {
  name: string
  description: string
  sql: string
}

const META_COMMANDS: MetaCommand[] = [
  {
    name: "\\l",
    description: "list databases",
    sql: `SELECT datname AS name, pg_get_userbyid(datdba) AS owner,
       pg_encoding_to_char(encoding) AS encoding,
       pg_size_pretty(pg_database_size(datname)) AS size
  FROM pg_database WHERE NOT datistemplate ORDER BY datname`,
  },
  {
    name: "\\dt",
    description: "list tables",
    sql: `SELECT schemaname AS schema, tablename AS name, tableowner AS owner
  FROM pg_tables
 WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
 ORDER BY 1, 2`,
  },
  {
    name: "\\dn",
    description: "list schemas",
    sql: `SELECT nspname AS name, pg_get_userbyid(nspowner) AS owner
  FROM pg_namespace
 WHERE nspname !~ '^pg_' AND nspname <> 'information_schema'
 ORDER BY 1`,
  },
  {
    name: "\\du",
    description: "list roles",
    sql: `SELECT rolname AS role, rolsuper AS superuser,
       rolcreatedb AS createdb, rolcanlogin AS login
  FROM pg_roles WHERE rolname !~ '^pg_' ORDER BY 1`,
  },
]

const BUILTIN_COMMANDS: { name: string; description: string }[] = [
  { name: "\\conninfo", description: "show connection info" },
  { name: "\\?", description: "show this help" },
  { name: "clear", description: "clear the screen" },
]

export const META_SQL: Record<string, string> = Object.fromEntries(
  META_COMMANDS.map((command) => [command.name, command.sql]),
)

export const HELP_TEXT = [
  "Available commands:",
  ...[...META_COMMANDS, ...BUILTIN_COMMANDS].map(
    ({ name, description }) => `  ${name.padEnd(11)} ${description}`,
  ),
  "Anything else runs as SQL (Enter to execute).",
].join("\n")
