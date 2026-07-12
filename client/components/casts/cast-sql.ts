import type { CreateCastOptions } from "@/lib/sql/cast"
import type { CreateCastFormValues } from "@/components/casts/create-cast-form"

export function toCreateCastOptions(
  values: CreateCastFormValues,
): CreateCastOptions {
  return {
    source: values.source,
    target: values.target,
    method: values.method,
    function: values.method === "function" ? values.function : undefined,
    context: values.context === "explicit" ? undefined : values.context,
  }
}
