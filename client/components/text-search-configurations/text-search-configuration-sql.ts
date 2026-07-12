import type { TextSearchConfigurationInfo } from "@/data/text-search-configurations"
import type {
  AlterTextSearchConfigurationChanges,
  CreateTextSearchConfigurationOptions,
} from "@/lib/sql/text-search-configuration"
import type { CreateTextSearchConfigurationFormValues } from "@/components/text-search-configurations/create-text-search-configuration-form"
import type { AlterTextSearchConfigurationFormValues } from "@/components/text-search-configurations/alter-text-search-configuration-form"

export function toCreateTextSearchConfigurationOptions(
  values: CreateTextSearchConfigurationFormValues,
): CreateTextSearchConfigurationOptions {
  return {
    schema: values.schema,
    name: values.name,
    copyFrom: values.copy_from || undefined,
    parser: values.parser || undefined,
  }
}

export function toAlterTextSearchConfigurationChanges(
  configuration: TextSearchConfigurationInfo,
  values: AlterTextSearchConfigurationFormValues,
): AlterTextSearchConfigurationChanges {
  return {
    schema: configuration.schema,
    name: configuration.name,
    rename: values.name !== configuration.name ? values.name : undefined,
    owner: values.owner !== configuration.owner ? values.owner : undefined,
    setSchema:
      values.schema !== configuration.schema ? values.schema : undefined,
  }
}
