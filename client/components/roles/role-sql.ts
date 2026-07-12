import type { RoleInfo } from "@/data/roles"
import type { AlterRoleChanges, CreateRoleOptions } from "@/lib/sql/role"
import type { CreateRoleFormValues } from "@/components/roles/create-role-form"
import type { AlterRoleFormValues } from "@/components/roles/alter-role-form"

export function toCreateRoleOptions(
  values: CreateRoleFormValues,
): CreateRoleOptions {
  return {
    name: values.name,
    superuser: values.superuser ? true : undefined,
    createDb: values.createdb ? true : undefined,
    createRole: values.createrole ? true : undefined,
    inherit: values.inherit ? undefined : false,
    login: values.login ? true : undefined,
    replication: values.replication ? true : undefined,
    bypassRls: values.bypassrls ? true : undefined,
    connectionLimit:
      values.connection_limit === "" || Number(values.connection_limit) === -1
        ? undefined
        : Number(values.connection_limit),
    password: values.password || undefined,
    validUntil: values.valid_until || undefined,
    memberOf: values.member_of.length ? values.member_of : undefined,
  }
}

export function toAlterRoleChanges(
  role: RoleInfo,
  values: AlterRoleFormValues,
): AlterRoleChanges {
  const flag = (value: boolean, current: boolean) =>
    value !== current ? value : undefined
  const connectionLimit = Number(values.connection_limit)
  return {
    name: role.name,
    rename: values.name !== role.name ? values.name : undefined,
    superuser: flag(values.superuser, role.superuser),
    createDb: flag(values.createdb, role.createDb),
    createRole: flag(values.createrole, role.createRole),
    inherit: flag(values.inherit, role.inherit),
    login: flag(values.login, role.login),
    replication: flag(values.replication, role.replication),
    bypassRls: flag(values.bypassrls, role.bypassRls),
    connectionLimit:
      connectionLimit !== role.connectionLimit ? connectionLimit : undefined,
    password: values.password || undefined,
    validUntil:
      values.valid_until !== (role.validUntil ?? "")
        ? values.valid_until || undefined
        : undefined,
    grant: values.member_of.filter((name) => !role.memberOf.includes(name)),
    revoke: role.memberOf.filter((name) => !values.member_of.includes(name)),
  }
}
