import type { RoleInfo } from "@/data/roles"

export function roleAttributes(role: RoleInfo): string[] {
  return [
    role.login && "login",
    role.superuser && "superuser",
    role.createDb && "create db",
    role.createRole && "create role",
    role.replication && "replication",
    role.bypassRls && "bypass rls",
    !role.inherit && "no inherit",
  ].filter((attribute) => typeof attribute === "string")
}
