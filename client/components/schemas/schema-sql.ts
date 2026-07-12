import type { SchemaInfo } from "@/data/schemas"
import type { AlterSchemaChanges, CreateSchemaOptions } from "@/lib/sql/schema"
import type { CreateSchemaFormValues } from "@/components/schemas/create-schema-form"
import type { AlterSchemaFormValues } from "@/components/schemas/alter-schema-form"

export function toCreateSchemaOptions(
  values: CreateSchemaFormValues,
): CreateSchemaOptions {
  return {
    name: values.name,
    owner: values.owner || undefined,
  }
}

export function toAlterSchemaChanges(
  schema: SchemaInfo,
  values: AlterSchemaFormValues,
): AlterSchemaChanges {
  return {
    name: schema.name,
    rename: values.name !== schema.name ? values.name : undefined,
    owner: values.owner !== schema.owner ? values.owner : undefined,
  }
}
