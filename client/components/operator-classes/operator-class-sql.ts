import type { OperatorClassInfo } from "@/data/operator-classes"
import type {
  AlterOperatorClassChanges,
  CreateOperatorClassOptions,
} from "@/lib/sql/operator-class"
import type { CreateOperatorClassFormValues } from "@/components/operator-classes/create-operator-class-form"
import type { AlterOperatorClassFormValues } from "@/components/operator-classes/alter-operator-class-form"

export function toCreateOperatorClassOptions(
  values: CreateOperatorClassFormValues,
): CreateOperatorClassOptions {
  return {
    schema: values.schema,
    name: values.name,
    method: values.method,
    inputType: values.input_type,
    isDefault: values.is_default ? true : undefined,
    storage: values.storage || undefined,
    operators: values.operators.filter((row) => row.operator.trim()),
    functions: values.functions.filter((row) => row.function.trim()),
  }
}

export function toAlterOperatorClassChanges(
  operatorClass: OperatorClassInfo,
  values: AlterOperatorClassFormValues,
): AlterOperatorClassChanges {
  return {
    schema: operatorClass.schema,
    name: operatorClass.name,
    method: operatorClass.method,
    rename: values.name !== operatorClass.name ? values.name : undefined,
    owner: values.owner !== operatorClass.owner ? values.owner : undefined,
    setSchema:
      values.schema !== operatorClass.schema ? values.schema : undefined,
  }
}
