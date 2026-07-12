import { queryOptions } from "@tanstack/react-query"

import { api } from "@/lib/api"

export type SettingInfo = {
  name: string
  setting: string
  unit: string | null
  category: string
  description: string | null
  context: string
  vartype: string
  source: string
  bootValue: string | null
  resetValue: string | null
  pendingRestart: boolean
}

export const settingsQuery = queryOptions({
  queryKey: ["configuration"],
  queryFn: () => api.get<SettingInfo[]>("/api/configuration"),
})
