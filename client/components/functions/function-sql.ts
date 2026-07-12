import type { FunctionInfo } from "@/data/functions"
import type {
  AlterFunctionChanges,
  CreateFunctionOptions,
} from "@/lib/sql/function"
import type { CreateFunctionFormValues } from "@/components/functions/create-function-form"
import type { AlterFunctionFormValues } from "@/components/functions/alter-function-form"

export function toCreateFunctionOptions(
  values: CreateFunctionFormValues,
): CreateFunctionOptions {
  return {
    schema: values.schema,
    name: values.name,
    arguments: values.arguments.trim() || undefined,
    returns: values.returns,
    language: values.language,
    volatility: values.volatility === "volatile" ? undefined : values.volatility,
    security: values.security === "definer" ? "definer" : undefined,
    orReplace: values.or_replace || undefined,
    body: values.body,
  }
}

export function toAlterFunctionChanges(
  fn: FunctionInfo,
  values: AlterFunctionFormValues,
): AlterFunctionChanges {
  const currentSecurity = fn.securityDefiner ? "definer" : "invoker"
  return {
    schema: fn.schema,
    name: fn.name,
    args: fn.arguments,
    security: values.security !== currentSecurity ? values.security : undefined,
    rename: values.name !== fn.name ? values.name : undefined,
    owner: values.owner !== fn.owner ? values.owner : undefined,
    setSchema: values.schema !== fn.schema ? values.schema : undefined,
  }
}
