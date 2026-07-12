import type { TextSearchParserInfo } from "@/data/text-search-parsers"
import type {
  AlterTextSearchParserChanges,
  CreateTextSearchParserOptions,
} from "@/lib/sql/text-search-parser"
import type { CreateTextSearchParserFormValues } from "@/components/text-search-parsers/create-text-search-parser-form"
import type { AlterTextSearchParserFormValues } from "@/components/text-search-parsers/alter-text-search-parser-form"

export function toCreateTextSearchParserOptions(
  values: CreateTextSearchParserFormValues,
): CreateTextSearchParserOptions {
  return {
    schema: values.schema,
    name: values.name,
    start: values.start,
    gettoken: values.gettoken,
    end: values.end,
    lextypes: values.lextypes,
    headline: values.headline || undefined,
  }
}

export function toAlterTextSearchParserChanges(
  parser: TextSearchParserInfo,
  values: AlterTextSearchParserFormValues,
): AlterTextSearchParserChanges {
  return {
    schema: parser.schema,
    name: parser.name,
    rename: values.name !== parser.name ? values.name : undefined,
    setSchema: values.schema !== parser.schema ? values.schema : undefined,
  }
}
