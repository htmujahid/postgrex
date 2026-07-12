import type { ViewInfo } from "@/data/views"
import type { AlterViewChanges, CreateViewOptions } from "@/lib/sql/view"
import type { CreateViewFormValues } from "@/components/views/create-view-form"
import type { AlterViewFormValues } from "@/components/views/alter-view-form"

export function toCreateViewOptions(
  values: CreateViewFormValues,
): CreateViewOptions {
  return {
    schema: values.schema,
    name: values.name,
    definition: values.definition,
    orReplace: values.or_replace || undefined,
    securityInvoker: values.security_invoker || undefined,
  }
}

export function toAlterViewChanges(
  view: ViewInfo,
  values: AlterViewFormValues,
): AlterViewChanges {
  return {
    schema: view.schema,
    name: view.name,
    rename: values.name !== view.name ? values.name : undefined,
    owner: values.owner !== view.owner ? values.owner : undefined,
    setSchema: values.schema !== view.schema ? values.schema : undefined,
    securityInvoker:
      values.security_invoker !== view.securityInvoker
        ? values.security_invoker
        : undefined,
  }
}
