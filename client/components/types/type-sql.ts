import type { TypeInfo } from "@/data/types"
import type { AlterTypeChanges, CreateTypeOptions } from "@/lib/sql/type"
import type { CreateTypeFormValues } from "@/components/types/create-type-form"
import type { AlterTypeFormValues } from "@/components/types/alter-type-form"

export function toCreateTypeOptions(
  values: CreateTypeFormValues,
): CreateTypeOptions {
  const base = { schema: values.schema, name: values.name }
  if (values.kind === "enum") {
    return {
      kind: "enum",
      ...base,
      labels: values.labels
        .map((label) => label.value.trim())
        .filter(Boolean),
    }
  }
  if (values.kind === "composite") {
    return {
      kind: "composite",
      ...base,
      attributes: values.attributes
        .map((attribute) => ({
          name: attribute.name.trim(),
          type: attribute.type.trim(),
        }))
        .filter((attribute) => attribute.name && attribute.type),
    }
  }
  return {
    kind: "range",
    ...base,
    subtype: values.subtype,
    subtypeOpclass: values.subtype_opclass || undefined,
    collation: values.collation || undefined,
    canonical: values.canonical || undefined,
    subtypeDiff: values.subtype_diff || undefined,
    multirangeTypeName: values.multirange_type_name || undefined,
  }
}

export function toAlterTypeChanges(
  type: TypeInfo,
  values: AlterTypeFormValues,
): AlterTypeChanges {
  const addValues = values.add_values
    .map((row) => ({
      value: row.value.trim(),
      placement: row.placement,
      neighbor: row.neighbor || undefined,
    }))
    .filter((row) => row.value)
  const addAttributes = values.add_attributes
    .map((row) => ({ name: row.name.trim(), type: row.type.trim() }))
    .filter((row) => row.name && row.type)
  return {
    schema: type.schema,
    name: type.name,
    rename: values.name !== type.name ? values.name : undefined,
    owner: values.owner !== type.owner ? values.owner : undefined,
    setSchema: values.schema !== type.schema ? values.schema : undefined,
    addValues:
      type.kind === "enum" && addValues.length ? addValues : undefined,
    addAttributes:
      type.kind === "composite" && addAttributes.length
        ? addAttributes
        : undefined,
  }
}
