import type { TextSearchDictionaryInfo } from "@/data/text-search-dictionaries"
import type {
  AlterTextSearchDictionaryChanges,
  CreateTextSearchDictionaryOptions,
} from "@/lib/sql/text-search-dictionary"
import type { CreateTextSearchDictionaryFormValues } from "@/components/text-search-dictionaries/create-text-search-dictionary-form"
import type { AlterTextSearchDictionaryFormValues } from "@/components/text-search-dictionaries/alter-text-search-dictionary-form"

export function toCreateTextSearchDictionaryOptions(
  values: CreateTextSearchDictionaryFormValues,
): CreateTextSearchDictionaryOptions {
  return {
    schema: values.schema,
    name: values.name,
    template: values.template,
    options: values.options || undefined,
  }
}

export function toAlterTextSearchDictionaryChanges(
  dictionary: TextSearchDictionaryInfo,
  values: AlterTextSearchDictionaryFormValues,
): AlterTextSearchDictionaryChanges {
  return {
    schema: dictionary.schema,
    name: dictionary.name,
    rename: values.name !== dictionary.name ? values.name : undefined,
    owner: values.owner !== dictionary.owner ? values.owner : undefined,
    setSchema: values.schema !== dictionary.schema ? values.schema : undefined,
  }
}
