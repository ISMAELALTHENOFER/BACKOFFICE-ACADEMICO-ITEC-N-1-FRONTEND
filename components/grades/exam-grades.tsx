"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import TableState from "@/components/common/table-state"
import { errorMessage, useFetch } from "@/hooks/use-fetch"
import apiClient from "@/lib/api-client"
import { assessmentTypeLabels } from "@/lib/labels"
import type { CourseResult, ExamView, GradeResult, GradeView } from "@/lib/types"

// Grade sheet for one exam. New grades go in one batch POST; changed grades are updated one by one with PUT.
export default function ExamGrades({ exam, roster, canEdit }: { exam: ExamView; roster: CourseResult[]; canEdit: boolean }) {
  const grades = useFetch<GradeView[]>(`/exams/${exam.id}/grades`)
  const [values, setValues] = useState<Record<number, string>>({})
  const [lineErrors, setLineErrors] = useState<Record<number, string>>({})
  const [saving, setSaving] = useState(false)

  const gradeOf = (enrollmentId: number) => grades.data?.find((g) => g.enrollmentId === enrollmentId)

  useEffect(() => {
    setValues(Object.fromEntries((grades.data ?? []).map((g) => [g.enrollmentId, String(g.value)])))
  }, [grades.data])

  const save = async () => {
    const changed = roster.filter((r) => values[r.enrollmentId] !== undefined && values[r.enrollmentId] !== "")
    const toCreate = changed.filter((r) => !gradeOf(r.enrollmentId))
    const toUpdate = changed.filter((r) => {
      const g = gradeOf(r.enrollmentId)
      return g && String(g.value) !== values[r.enrollmentId]
    })
    if (toCreate.length + toUpdate.length === 0) return

    setSaving(true)
    const errors: Record<number, string> = {}
    try {
      if (toCreate.length > 0) {
        const response = await apiClient.post<GradeResult[]>(
          `/exams/${exam.id}/grades`,
          toCreate.map((r) => ({ enrollmentId: r.enrollmentId, value: Number(values[r.enrollmentId]) }))
        )
        // Partial success: every line says whether it was saved.
        response.data.filter((line) => line.error).forEach((line) => (errors[line.enrollmentId] = line.error!))
      }
      for (const r of toUpdate) {
        try {
          await apiClient.put(`/grades/${gradeOf(r.enrollmentId)!.id}`, { value: Number(values[r.enrollmentId]) })
        } catch (e) {
          errors[r.enrollmentId] = errorMessage(e)
        }
      }
    } catch (e) {
      toast.error(errorMessage(e))
    }
    setSaving(false)
    await grades.reload()
    setLineErrors(errors)
    const failed = Object.keys(errors).length
    if (failed > 0) toast.warning(`${failed} nota(s) no se guardaron. Revise el detalle en la planilla.`)
    else toast.success("Notas guardadas")
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>
          {assessmentTypeLabels[exam.type]} · {exam.date} · {exam.description}
        </CardTitle>
        {canEdit && (
          <Button onClick={save} disabled={saving || grades.loading}>
            {saving ? "Guardando..." : "Guardar notas"}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Alumno</TableHead>
              <TableHead className="w-40">Nota</TableHead>
              <TableHead>Detalle</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableState
              colSpan={3}
              loading={grades.loading}
              error={grades.error}
              empty={roster.length === 0}
              emptyMessage="La comisión no tiene alumnos inscriptos."
            />
            {!grades.loading &&
              roster.map((r) => (
                <TableRow key={r.enrollmentId}>
                  <TableCell className="font-medium">{r.student}</TableCell>
                  <TableCell>
                    {canEdit ? (
                      <Input
                        type="number"
                        min={0}
                        max={10}
                        step="0.01"
                        aria-label={`Nota de ${r.student}`}
                        value={values[r.enrollmentId] ?? ""}
                        onChange={(e) => setValues({ ...values, [r.enrollmentId]: e.target.value })}
                      />
                    ) : (
                      (gradeOf(r.enrollmentId)?.value ?? "—")
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-red-600">{lineErrors[r.enrollmentId]}</TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
