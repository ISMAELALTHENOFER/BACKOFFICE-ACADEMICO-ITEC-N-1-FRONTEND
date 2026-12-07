"use client"

import { useMemo } from "react"
import { useAuth } from "@/hooks/use-auth"
import { useFetch } from "@/hooks/use-fetch"
import type { CommissionResponse } from "@/lib/types"

// Commissions visible to the current user. The backend merges every role of the user, so a
// STAFF + TEACHER acting as TEACHER would get all of them: keep only the ones they teach.
// shortcut: matches by full name because the token carries no teacher id; needs a backend "mine" filter if names collide.
export function useCommissions(enabled = true) {
  const { user } = useAuth()
  const result = useFetch<CommissionResponse[]>(enabled ? "/commissions" : null)
  const fullName = user?.role === "TEACHER" ? `${user.nombres ?? ""} ${user.apellido ?? ""}` : null

  const data = useMemo(
    () => (fullName && result.data ? result.data.filter((c) => c.teacherName === fullName) : result.data),
    [fullName, result.data]
  )
  return { ...result, data }
}

export const commissionLabel = (c: CommissionResponse) =>
  `#${c.id} · ${c.subjectCode} ${c.subjectName} · ${c.semesterNumber}° cuat. ${c.semesterYear}`
