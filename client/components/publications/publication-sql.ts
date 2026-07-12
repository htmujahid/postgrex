import type { PublicationInfo } from "@/data/publications"
import {
  enabledOperations,
  type AlterPublicationChanges,
  type CreatePublicationOptions,
} from "@/lib/sql/publication"
import type { CreatePublicationFormValues } from "@/components/publications/create-publication-form"
import type { AlterPublicationFormValues } from "@/components/publications/alter-publication-form"

export function toCreatePublicationOptions(
  values: CreatePublicationFormValues,
): CreatePublicationOptions {
  const operations = enabledOperations(values)
  return {
    name: values.name,
    allTables: values.all_tables || undefined,
    tables: values.all_tables ? undefined : values.tables,
    schemas: values.all_tables ? undefined : values.schemas,
    publish: operations.length === 4 ? undefined : operations.join(", "),
    viaPartitionRoot: values.via_partition_root || undefined,
  }
}

const sameList = (a: string[], b: string[]) => {
  const left = [...a].sort()
  const right = [...b].sort()
  return left.length === right.length && left.every((v, i) => v === right[i])
}

export function toAlterPublicationChanges(
  publication: PublicationInfo,
  values: AlterPublicationFormValues,
): AlterPublicationChanges {
  const operations = enabledOperations(values)
  const operationsChanged =
    values.inserts !== publication.inserts ||
    values.updates !== publication.updates ||
    values.deletes !== publication.deletes ||
    values.truncates !== publication.truncates
  const membershipChanged =
    !publication.allTables &&
    (!sameList(values.tables, publication.tables) ||
      !sameList(values.schemas, publication.schemas))
  return {
    name: publication.name,
    rename: values.name !== publication.name ? values.name : undefined,
    owner: values.owner !== publication.owner ? values.owner : undefined,
    publish: operationsChanged ? operations.join(", ") : undefined,
    viaPartitionRoot:
      values.via_partition_root !== publication.viaPartitionRoot
        ? values.via_partition_root
        : undefined,
    setTables: membershipChanged ? values.tables : undefined,
    setSchemas: membershipChanged ? values.schemas : undefined,
  }
}
