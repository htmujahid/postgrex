import type { ExtensionInfo } from "@/data/extensions"
import type {
  AlterExtensionChanges,
  CreateExtensionOptions,
} from "@/lib/sql/extension"
import type { CreateExtensionFormValues } from "@/components/extensions/create-extension-form"
import type { AlterExtensionFormValues } from "@/components/extensions/alter-extension-form"

export function toCreateExtensionOptions(
  values: CreateExtensionFormValues,
): CreateExtensionOptions {
  return {
    name: values.name,
    schema: values.schema || undefined,
    version: values.version || undefined,
    cascade: values.cascade || undefined,
  }
}

export function toAlterExtensionChanges(
  extension: ExtensionInfo,
  values: AlterExtensionFormValues,
): AlterExtensionChanges {
  return {
    name: extension.name,
    update: values.update || undefined,
    updateTo:
      values.update && values.update_to ? values.update_to : undefined,
    schema: values.schema !== extension.schema ? values.schema : undefined,
  }
}
