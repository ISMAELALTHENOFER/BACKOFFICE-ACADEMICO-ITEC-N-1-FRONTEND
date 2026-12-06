"use client"

import { useFetch } from "@/hooks/use-fetch"
import type { CourseResult } from "@/lib/types"

// Students enrolled in a commission. Uses the record book because GET /enrollments is not allowed for TEACHER.
export function useRoster(commissionId: string) {
  return useFetch<CourseResult[]>(commissionId ? `/reports/record-book?commissionId=${commissionId}` : null)
}
