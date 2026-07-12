import type { RuleInfo } from "@/data/rules"
import type { AlterRuleChanges, CreateRuleOptions } from "@/lib/sql/rule"
import type { CreateRuleFormValues } from "@/components/rules/create-rule-form"
import type { AlterRuleFormValues } from "@/components/rules/alter-rule-form"

export function toCreateRuleOptions(
  values: CreateRuleFormValues,
): CreateRuleOptions {
  return {
    name: values.name,
    table: values.table,
    event: values.event,
    condition: values.condition || undefined,
    instead: values.instead || undefined,
    command: values.command,
  }
}

export function toAlterRuleChanges(
  rule: RuleInfo,
  values: AlterRuleFormValues,
): AlterRuleChanges {
  return {
    table: `${rule.schema}.${rule.table}`,
    name: rule.name,
    rename: values.name !== rule.name ? values.name : undefined,
  }
}
