import type { CreateTransformOptions } from "@/lib/sql/transform"
import type { CreateTransformFormValues } from "@/components/transforms/create-transform-form"

export function toCreateTransformOptions(
  values: CreateTransformFormValues,
): CreateTransformOptions {
  return {
    type: values.type,
    language: values.language,
    fromSql: values.from_sql || undefined,
    toSql: values.to_sql || undefined,
  }
}
