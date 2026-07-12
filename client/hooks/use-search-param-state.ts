import { useCallback } from "react"
import { useSearchParams } from "react-router"

export function useSearchParamState(
  key: string,
): [string, (value: string) => void] {
  const [params, setParams] = useSearchParams()
  const value = params.get(key) ?? ""
  const setValue = useCallback(
    (next: string) => {
      setParams(
        (current) => {
          const merged = new URLSearchParams(current)
          if (next) {
            merged.set(key, next)
          } else {
            merged.delete(key)
          }
          return merged
        },
        { replace: true },
      )
    },
    [key, setParams],
  )
  return [value, setValue]
}
