import type { ProcedureInfo } from "@/data/procedures"
import type {
  AlterProcedureChanges,
  CreateProcedureOptions,
} from "@/lib/sql/procedure"
import type { CreateProcedureFormValues } from "@/components/procedures/create-procedure-form"
import type { AlterProcedureFormValues } from "@/components/procedures/alter-procedure-form"

export function toCreateProcedureOptions(
  values: CreateProcedureFormValues,
): CreateProcedureOptions {
  return {
    schema: values.schema,
    name: values.name,
    arguments: values.arguments.trim() || undefined,
    language: values.language,
    security: values.security === "definer" ? "definer" : undefined,
    orReplace: values.or_replace || undefined,
    body: values.body,
  }
}

export function toAlterProcedureChanges(
  procedure: ProcedureInfo,
  values: AlterProcedureFormValues,
): AlterProcedureChanges {
  const currentSecurity = procedure.securityDefiner ? "definer" : "invoker"
  return {
    schema: procedure.schema,
    name: procedure.name,
    args: procedure.arguments,
    security:
      values.security !== currentSecurity ? values.security : undefined,
    rename: values.name !== procedure.name ? values.name : undefined,
    owner: values.owner !== procedure.owner ? values.owner : undefined,
    setSchema:
      values.schema !== procedure.schema ? values.schema : undefined,
  }
}
