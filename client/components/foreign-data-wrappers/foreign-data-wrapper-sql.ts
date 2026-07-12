import type { ForeignDataWrapperInfo } from "@/data/foreign-data-wrappers"
import type {
  AlterForeignDataWrapperChanges,
  CreateForeignDataWrapperOptions,
} from "@/lib/sql/foreign-data-wrapper"
import {
  alterOptionsClause,
  parseCatalogOptions,
  parseOptionsInput,
} from "@/lib/sql/utils"
import type { CreateForeignDataWrapperFormValues } from "@/components/foreign-data-wrappers/create-foreign-data-wrapper-form"
import type { AlterForeignDataWrapperFormValues } from "@/components/foreign-data-wrappers/alter-foreign-data-wrapper-form"

export function toCreateForeignDataWrapperOptions(
  values: CreateForeignDataWrapperFormValues,
): CreateForeignDataWrapperOptions {
  const options = parseOptionsInput(values.options)
  return {
    name: values.name,
    handler: values.handler || undefined,
    validator: values.validator || undefined,
    options: options.length ? options : undefined,
  }
}

export function toAlterForeignDataWrapperChanges(
  wrapper: ForeignDataWrapperInfo,
  values: AlterForeignDataWrapperFormValues,
): AlterForeignDataWrapperChanges {
  const optionsBody = alterOptionsClause(
    parseCatalogOptions(wrapper.options),
    parseOptionsInput(values.options),
  )
  return {
    name: wrapper.name,
    rename: values.name !== wrapper.name ? values.name : undefined,
    owner: values.owner !== wrapper.owner ? values.owner : undefined,
    options: optionsBody || undefined,
  }
}
