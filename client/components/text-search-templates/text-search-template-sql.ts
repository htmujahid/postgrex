import type { TextSearchTemplateInfo } from "@/data/text-search-templates"
import type {
  AlterTextSearchTemplateChanges,
  CreateTextSearchTemplateOptions,
} from "@/lib/sql/text-search-template"
import type { CreateTextSearchTemplateFormValues } from "@/components/text-search-templates/create-text-search-template-form"
import type { AlterTextSearchTemplateFormValues } from "@/components/text-search-templates/alter-text-search-template-form"

export function toCreateTextSearchTemplateOptions(
  values: CreateTextSearchTemplateFormValues,
): CreateTextSearchTemplateOptions {
  return {
    schema: values.schema,
    name: values.name,
    lexize: values.lexize,
    init: values.init || undefined,
  }
}

export function toAlterTextSearchTemplateChanges(
  template: TextSearchTemplateInfo,
  values: AlterTextSearchTemplateFormValues,
): AlterTextSearchTemplateChanges {
  return {
    schema: template.schema,
    name: template.name,
    rename: values.name !== template.name ? values.name : undefined,
    setSchema: values.schema !== template.schema ? values.schema : undefined,
  }
}
