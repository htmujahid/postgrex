import type { PolicyInfo } from "@/data/policies"
import type { AlterPolicyChanges, CreatePolicyOptions } from "@/lib/sql/policy"
import type { CreatePolicyFormValues } from "@/components/policies/create-policy-form"
import type { AlterPolicyFormValues } from "@/components/policies/alter-policy-form"

export function toCreatePolicyOptions(
  values: CreatePolicyFormValues,
): CreatePolicyOptions {
  return {
    name: values.name,
    table: values.table,
    command: values.command === "ALL" ? undefined : values.command,
    type: values.type === "restrictive" ? "restrictive" : undefined,
    roles: values.roles.length ? values.roles : undefined,
    using: values.using || undefined,
    withCheck: values.with_check || undefined,
  }
}

export function toAlterPolicyChanges(
  policy: PolicyInfo,
  values: AlterPolicyFormValues,
): AlterPolicyChanges {
  const rolesChanged =
    values.roles.length !== policy.roles.length ||
    values.roles.some((role) => !policy.roles.includes(role))
  return {
    table: `${policy.schema}.${policy.table}`,
    name: policy.name,
    rename: values.name !== policy.name ? values.name : undefined,
    roles: rolesChanged && values.roles.length ? values.roles : undefined,
    using:
      values.using && values.using !== (policy.using ?? "")
        ? values.using
        : undefined,
    withCheck:
      values.with_check && values.with_check !== (policy.withCheck ?? "")
        ? values.with_check
        : undefined,
  }
}
