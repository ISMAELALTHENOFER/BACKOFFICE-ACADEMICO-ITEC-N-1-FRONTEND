"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { NativeSelect } from "@/components/ui/native-select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import Field from "@/components/common/field"
import { commissionLabel } from "@/hooks/use-commissions"
import { useFetch } from "@/hooks/use-fetch"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import type { CommissionResponse, StudentCareerResponse, StudentResponse } from "@/lib/types"

export default function EnrollDialog({
  open,
  students,
  commissions,
  onClose,
  onSaved,
}: {
  open: boolean
  students: StudentResponse[]
  commissions: CommissionResponse[]
  onClose: () => void
  onSaved: () => void
}) {
  const [studentId, setStudentId] = useState("")
  const [studentCareerId, setStudentCareerId] = useState("")
  const [commissionId, setCommissionId] = useState("")
  const [saving, setSaving] = useState(false)
  const careers = useFetch<StudentCareerResponse[]>(studentId ? `/students/${studentId}/careers` : null)

  useEffect(() => {
    if (open) {
      setStudentId("")
      setStudentCareerId("")
      setCommissionId("")
    }
  }, [open])

  // Pre-select when the student has a single career.
  useEffect(() => {
    if (careers.data?.length === 1) setStudentCareerId(String(careers.data[0].id))
  }, [careers.data])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const ok = await runAction(
      () => apiClient.post("/enrollments", { studentCareerId: Number(studentCareerId), commissionId: Number(commissionId) }),
      "Inscripción registrada"
    )
    setSaving(false)
    if (ok) {
      onClose()
      onSaved()
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Nueva inscripción a comisión</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Alumno" htmlFor="e-student">
            <NativeSelect
              id="e-student"
              value={studentId}
              onChange={(e) => {
                setStudentId(e.target.value)
                setStudentCareerId("")
              }}
              required
            >
              <option value="">Seleccionar...</option>
              {students
                .filter((s) => s.status === "ACTIVE")
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.lastName}, {s.name} ({s.dni})
                  </option>
                ))}
            </NativeSelect>
          </Field>
          <Field label="Carrera del alumno" htmlFor="e-career">
            <NativeSelect
              id="e-career"
              value={studentCareerId}
              onChange={(e) => setStudentCareerId(e.target.value)}
              required
              disabled={!studentId}
            >
              <option value="">{studentId && careers.data?.length === 0 ? "El alumno no tiene carreras" : "Seleccionar..."}</option>
              {careers.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.careerName} - {c.studyPlanName}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field label="Comisión" htmlFor="e-commission">
            <NativeSelect id="e-commission" value={commissionId} onChange={(e) => setCommissionId(e.target.value)} required>
              <option value="">Seleccionar...</option>
              {commissions.map((c) => (
                <option key={c.id} value={c.id}>
                  {commissionLabel(c)}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <p className="text-xs text-gray-500">Para inscribirse, el alumno debe tener aprobadas o promocionadas las correlativas.</p>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Inscribiendo..." : "Inscribir"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
