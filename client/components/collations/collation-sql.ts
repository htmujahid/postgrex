import type { CollationInfo } from "@/data/collations"
import type {
  AlterCollationChanges,
  CreateCollationOptions,
} from "@/lib/sql/collation"
import type { CreateCollationFormValues } from "@/components/collations/create-collation-form"
import type { AlterCollationFormValues } from "@/components/collations/alter-collation-form"

export function toCreateCollationOptions(
  values: CreateCollationFormValues,
): CreateCollationOptions {
  if (values.copy_from) {
    return {
      schema: values.schema,
      name: values.name,
      fromCollation: values.copy_from,
    }
  }
  return {
    schema: values.schema,
    name: values.name,
    locale: values.locale || undefined,
    provider: values.provider || undefined,
    deterministic: values.deterministic ? undefined : false,
  }
}

export function toAlterCollationChanges(
  collation: CollationInfo,
  values: AlterCollationFormValues,
): AlterCollationChanges {
  return {
    schema: collation.schema,
    name: collation.name,
    rename: values.name !== collation.name ? values.name : undefined,
    owner: values.owner !== collation.owner ? values.owner : undefined,
    setSchema:
      values.schema !== collation.schema ? values.schema : undefined,
    refreshVersion: values.refresh_version || undefined,
  }
}
