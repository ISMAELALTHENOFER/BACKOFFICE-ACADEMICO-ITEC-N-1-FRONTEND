"use client"

import { useFetch } from "@/hooks/use-fetch"
import type { CommissionResponse } from "@/lib/types"

// Commissions visible to the current user: the backend already returns only their own for a TEACHER.
export function useCommissions() {
  return useFetch<CommissionResponse[]>("/commissions")
}

export const commissionLabel = (c: CommissionResponse) =>
  `#${c.id} · ${c.subjectCode} ${c.subjectName} · ${c.semesterNumber}° cuat. ${c.semesterYear}`
