import type { UserMappingInfo } from "@/data/user-mappings"
import type {
  AlterUserMappingChanges,
  CreateUserMappingOptions,
} from "@/lib/sql/user-mapping"
import { parseCatalogOptions, parseOptionsInput } from "@/lib/sql/utils"
import type { CreateUserMappingFormValues } from "@/components/user-mappings/create-user-mapping-form"
import type { AlterUserMappingFormValues } from "@/components/user-mappings/alter-user-mapping-form"

export function toCreateUserMappingOptions(
  values: CreateUserMappingFormValues,
): CreateUserMappingOptions {
  const entries = parseOptionsInput(values.options)
  return {
    user: values.user,
    server: values.server,
    options: entries.length ? entries : undefined,
  }
}

export function toAlterUserMappingChanges(
  mapping: UserMappingInfo,
  values: AlterUserMappingFormValues,
): AlterUserMappingChanges {
  return {
    user: mapping.user,
    server: mapping.server,
    currentOptions: parseCatalogOptions(mapping.options),
    options: parseOptionsInput(values.options),
  }
}
