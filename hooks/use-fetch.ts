"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import apiClient from "@/lib/api-client"

// Loads `endpoint` with GET. Pass null to skip loading (e.g. until a filter is chosen).
export function useFetch<T>(endpoint: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const lastRequest = useRef(0)

  const reload = useCallback(async () => {
    const requestId = ++lastRequest.current
    if (!endpoint) {
      setData(null)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.get<T>(endpoint)
      if (requestId === lastRequest.current) setData(response.data)
    } catch (e) {
      if (requestId === lastRequest.current) setError(errorMessage(e))
    } finally {
      if (requestId === lastRequest.current) setLoading(false)
    }
  }, [endpoint])

  useEffect(() => {
    reload()
  }, [reload])

  return { data, loading, error, reload }
}

export function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Ocurrió un error inesperado"
}
