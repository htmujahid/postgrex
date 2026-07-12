import { sqlInteger } from "@/lib/sql/utils"

export function cancelQuerySql(pid: number): string {
  return `SELECT pg_cancel_backend(${sqlInteger(pid)})`
}

export function terminateBackendSql(pid: number): string {
  return `SELECT pg_terminate_backend(${sqlInteger(pid)})`
}
