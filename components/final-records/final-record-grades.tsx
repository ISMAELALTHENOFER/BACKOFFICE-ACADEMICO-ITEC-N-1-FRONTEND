"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import TableState from "@/components/common/table-state"
import CourseStatusBadge from "@/components/common/course-status-badge"
import { useFetch } from "@/hooks/use-fetch"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import type { CourseResult, FinalRecordView, GradeView } from "@/lib/types"

// Final grades of one record. Only REGULAR students can take the final; already graded ones stay listed.
export default function FinalRecordGrades({
  record,
  roster,
  canEdit,
  onChanged,
}: {
  record: FinalRecordView
  roster: CourseResult[]
  canEdit: boolean
  onChanged: () => void
}) {
  const grades = useFetch<GradeView[]>(`/exams/${record.examId}/grades`)
  const [values, setValues] = useState<Record<number, string>>({})
  const [savingId, setSavingId] = useState<number | null>(null)
  const editable = canEdit && record.status === "OPEN"

  const gradeOf = (enrollmentId: number) => grades.data?.find((g) => g.enrollmentId === enrollmentId)
  const students = roster.filter((r) => r.status === "REGULAR" || gradeOf(r.enrollmentId))

  useEffect(() => {
    setValues(Object.fromEntries((grades.data ?? []).map((g) => [g.enrollmentId, String(g.value)])))
  }, [grades.data])

  const save = async (enrollmentId: number) => {
    const value = Number(values[enrollmentId])
    const existing = gradeOf(enrollmentId)
    setSavingId(enrollmentId)
    const ok = await runAction(
      () =>
        existing
          ? apiClient.put(`/grades/${existing.id}`, { value })
          : apiClient.post(`/final-records/${record.id}/grades`, { enrollmentId, value }),
      "Nota de final guardada"
    )
    setSavingId(null)
    if (ok) {
      grades.reload()
      onChanged()
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Acta del {record.date} · {record.description}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Alumno</TableHead>
              <TableHead>Condición</TableHead>
              <TableHead className="w-40">Nota</TableHead>
              {editable && <TableHead className="w-28" />}
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableState
              colSpan={editable ? 4 : 3}
              loading={grades.loading}
              error={grades.error}
              empty={students.length === 0}
              emptyMessage="No hay alumnos regulares para rendir el final."
            />
            {!grades.loading &&
              students.map((r) => (
                <TableRow key={r.enrollmentId}>
                  <TableCell className="font-medium">{r.student}</TableCell>
                  <TableCell>
                    <CourseStatusBadge status={r.status} />
                  </TableCell>
                  <TableCell>
                    {editable ? (
                      <Input
                        type="number"
                        min={0}
                        max={10}
                        step="0.01"
                        aria-label={`Nota de final de ${r.student}`}
                        value={values[r.enrollmentId] ?? ""}
                        onChange={(e) => setValues({ ...values, [r.enrollmentId]: e.target.value })}
                      />
                    ) : (
                      (gradeOf(r.enrollmentId)?.value ?? "—")
                    )}
                  </TableCell>
                  {editable && (
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!values[r.enrollmentId] || savingId === r.enrollmentId}
                        onClick={() => save(r.enrollmentId)}
                      >
                        {savingId === r.enrollmentId ? "Guardando..." : "Guardar"}
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
