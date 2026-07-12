import type { LanguageInfo } from "@/data/languages"
import type {
  AlterLanguageChanges,
  CreateLanguageOptions,
} from "@/lib/sql/language"
import type { CreateLanguageFormValues } from "@/components/languages/create-language-form"
import type { AlterLanguageFormValues } from "@/components/languages/alter-language-form"

export function toCreateLanguageOptions(
  values: CreateLanguageFormValues,
): CreateLanguageOptions {
  return {
    name: values.name,
    trusted: values.trusted ? true : undefined,
    handler: values.handler || undefined,
    inlineHandler: values.inline_handler || undefined,
    validator: values.validator || undefined,
  }
}

export function toAlterLanguageChanges(
  language: LanguageInfo,
  values: AlterLanguageFormValues,
): AlterLanguageChanges {
  return {
    name: language.name,
    rename: values.name !== language.name ? values.name : undefined,
    owner: values.owner !== language.owner ? values.owner : undefined,
  }
}
