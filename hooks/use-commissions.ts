"use client"

import { useAuth } from "@/hooks/use-auth"
import { useFetch } from "@/hooks/use-fetch"
import type { CommissionResponse } from "@/lib/types"

// Commissions visible to the current user: all of them, or only their own for a TEACHER.
export function useCommissions() {
  const { user } = useAuth()
  const result = useFetch<CommissionResponse[]>("/commissions")
  const fullName = `${user?.nombres ?? ""} ${user?.apellido ?? ""}`.trim()
  // shortcut: the backend has no "my commissions" route, so a teacher's commissions are matched by
  // full name (teacherName = name + " " + lastName); switch to a backend filter when one exists.
  const data = user?.role === "TEACHER" ? (result.data?.filter((c) => c.teacherName === fullName) ?? null) : result.data
  return { ...result, data }
}

export const commissionLabel = (c: CommissionResponse) =>
  `#${c.id} · ${c.subjectCode} ${c.subjectName} · ${c.semesterNumber}° cuat. ${c.semesterYear}`
