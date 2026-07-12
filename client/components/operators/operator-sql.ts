import type { OperatorInfo } from "@/data/operators"
import type {
  AlterOperatorChanges,
  CreateOperatorOptions,
} from "@/lib/sql/operator"
import type { CreateOperatorFormValues } from "@/components/operators/create-operator-form"
import type { AlterOperatorFormValues } from "@/components/operators/alter-operator-form"

export function toCreateOperatorOptions(
  values: CreateOperatorFormValues,
): CreateOperatorOptions {
  return {
    schema: values.schema,
    name: values.name,
    function: values.function,
    leftType: values.left_type || undefined,
    rightType: values.right_type || undefined,
    commutator: values.commutator || undefined,
    negator: values.negator || undefined,
  }
}

export function toAlterOperatorChanges(
  operator: OperatorInfo,
  values: AlterOperatorFormValues,
): AlterOperatorChanges {
  return {
    schema: operator.schema,
    name: operator.name,
    leftType: operator.leftType,
    rightType: operator.rightType,
    owner: values.owner !== operator.owner ? values.owner : undefined,
    setSchema: values.schema !== operator.schema ? values.schema : undefined,
  }
}
