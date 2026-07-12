import type { OperatorFamilyInfo } from "@/data/operator-families"
import type {
  AlterOperatorFamilyChanges,
  CreateOperatorFamilyOptions,
} from "@/lib/sql/operator-family"
import type { CreateOperatorFamilyFormValues } from "@/components/operator-families/create-operator-family-form"
import type { AlterOperatorFamilyFormValues } from "@/components/operator-families/alter-operator-family-form"

export function toCreateOperatorFamilyOptions(
  values: CreateOperatorFamilyFormValues,
): CreateOperatorFamilyOptions {
  return {
    schema: values.schema,
    name: values.name,
    method: values.method,
  }
}

export function toAlterOperatorFamilyChanges(
  family: OperatorFamilyInfo,
  values: AlterOperatorFamilyFormValues,
): AlterOperatorFamilyChanges {
  return {
    schema: family.schema,
    name: family.name,
    method: family.method,
    rename: values.name !== family.name ? values.name : undefined,
    owner: values.owner !== family.owner ? values.owner : undefined,
    setSchema: values.schema !== family.schema ? values.schema : undefined,
  }
}
