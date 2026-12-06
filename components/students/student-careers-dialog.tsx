"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import Field from "@/components/common/field"
import TableState from "@/components/common/table-state"
import { useFetch } from "@/hooks/use-fetch"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import type { CareerResponse, StudentCareerResponse, StudentResponse, StudyPlanResponse } from "@/lib/types"

export default function StudentCareersDialog({ student, onClose }: { student: StudentResponse | null; onClose: () => void }) {
  const [careerId, setCareerId] = useState("")
  const [studyPlanId, setStudyPlanId] = useState("")
  const [enrollmentYear, setEnrollmentYear] = useState(String(new Date().getFullYear()))
  const [saving, setSaving] = useState(false)

  const careers = useFetch<StudentCareerResponse[]>(student ? `/students/${student.id}/careers` : null)
  const catalog = useFetch<CareerResponse[]>(student ? "/careers" : null)
  const plans = useFetch<StudyPlanResponse[]>(careerId ? `/study-plans?careerId=${careerId}` : null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!student) return
    setSaving(true)
    const ok = await runAction(
      () => apiClient.post(`/students/${student.id}/careers`, { studyPlanId: Number(studyPlanId), enrollmentYear: Number(enrollmentYear) }),
      "Alumno inscripto en la carrera"
    )
    setSaving(false)
    if (ok) {
      setStudyPlanId("")
      careers.reload()
    }
  }

  return (
    <Dialog open={!!student} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            Carreras de {student?.name} {student?.lastName}
          </DialogTitle>
        </DialogHeader>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Carrera</TableHead>
              <TableHead>Plan de estudios</TableHead>
              <TableHead>Año de ingreso</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableState
              colSpan={3}
              loading={careers.loading}
              error={careers.error}
              empty={(careers.data ?? []).length === 0}
              emptyMessage="El alumno no está inscripto en ninguna carrera."
            />
            {!careers.loading &&
              careers.data?.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>{c.careerName}</TableCell>
                  <TableCell>{c.studyPlanName}</TableCell>
                  <TableCell>{c.enrollmentYear}</TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end border-t pt-4">
          <Field label="Carrera" htmlFor="career">
            <NativeSelect
              id="career"
              value={careerId}
              onChange={(e) => {
                setCareerId(e.target.value)
                setStudyPlanId("")
              }}
              required
            >
              <option value="">Seleccionar...</option>
              {catalog.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label="Plan" htmlFor="plan">
            <NativeSelect id="plan" value={studyPlanId} onChange={(e) => setStudyPlanId(e.target.value)} required disabled={!careerId}>
              <option value="">Seleccionar...</option>
              {plans.data?.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label="Año de ingreso" htmlFor="year">
            <Input id="year" type="number" value={enrollmentYear} onChange={(e) => setEnrollmentYear(e.target.value)} required />
          </Field>
          <Button type="submit" disabled={saving}>
            {saving ? "Inscribiendo..." : "Inscribir"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
