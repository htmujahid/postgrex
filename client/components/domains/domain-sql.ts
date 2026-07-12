import type { DomainInfo } from "@/data/domains"
import type { AlterDomainChanges, CreateDomainOptions } from "@/lib/sql/domain"
import type { CreateDomainFormValues } from "@/components/domains/create-domain-form"
import type { AlterDomainFormValues } from "@/components/domains/alter-domain-form"

export function toCreateDomainOptions(
  values: CreateDomainFormValues,
): CreateDomainOptions {
  return {
    schema: values.schema,
    name: values.name,
    type: values.type,
    default: values.default || undefined,
    notNull: values.not_null || undefined,
    check: values.check || undefined,
  }
}

export function toAlterDomainChanges(
  domain: DomainInfo,
  values: AlterDomainFormValues,
): AlterDomainChanges {
  const currentDefault = domain.default ?? ""
  return {
    schema: domain.schema,
    name: domain.name,
    rename: values.name !== domain.name ? values.name : undefined,
    owner: values.owner !== domain.owner ? values.owner : undefined,
    setSchema: values.schema !== domain.schema ? values.schema : undefined,
    default:
      values.default !== currentDefault
        ? values.default || null
        : undefined,
    notNull:
      values.not_null !== domain.notNull ? values.not_null : undefined,
  }
}
