import type { CreateAccessMethodOptions } from "@/lib/sql/access-method"
import type { CreateAccessMethodFormValues } from "@/components/access-methods/create-access-method-form"

export function toCreateAccessMethodOptions(
  values: CreateAccessMethodFormValues,
): CreateAccessMethodOptions {
  return {
    name: values.name,
    type: values.type === "table" ? "table" : "index",
    handler: values.handler,
  }
}
