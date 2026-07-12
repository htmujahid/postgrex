import type { ConversionInfo } from "@/data/conversions"
import type {
  AlterConversionChanges,
  CreateConversionOptions,
} from "@/lib/sql/conversion"
import type { CreateConversionFormValues } from "@/components/conversions/create-conversion-form"
import type { AlterConversionFormValues } from "@/components/conversions/alter-conversion-form"

export function toCreateConversionOptions(
  values: CreateConversionFormValues,
): CreateConversionOptions {
  return {
    schema: values.schema,
    name: values.name,
    forEncoding: values.for_encoding,
    toEncoding: values.to_encoding,
    function: values.function,
    isDefault: values.is_default || undefined,
  }
}

export function toAlterConversionChanges(
  conversion: ConversionInfo,
  values: AlterConversionFormValues,
): AlterConversionChanges {
  return {
    schema: conversion.schema,
    name: conversion.name,
    rename: values.name !== conversion.name ? values.name : undefined,
    owner: values.owner !== conversion.owner ? values.owner : undefined,
    setSchema:
      values.schema !== conversion.schema ? values.schema : undefined,
  }
}
