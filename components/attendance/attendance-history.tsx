"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { NativeSelect } from "@/components/ui/native-select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import Field from "@/components/common/field"
import TableState from "@/components/common/table-state"
import { useFetch } from "@/hooks/use-fetch"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import { attendanceStatusLabels, formatPercentage } from "@/lib/labels"
import type { AttendanceResponse, CourseResult, HistoryResponse } from "@/lib/types"

const conditionLabels: Record<HistoryResponse["condition"], string> = {
  REGULAR: "Regular",
  NOT_REGULAR: "No regular",
  NO_RECORDS: "Sin registros",
}

function JustifyDialog({
  attendance,
  onClose,
  onSaved,
}: {
  attendance: AttendanceResponse | null
  onClose: () => void
  onSaved: () => void
}) {
  const [reason, setReason] = useState("")
  const [certificate, setCertificate] = useState("")
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    setReason("")
    setCertificate("")
  }, [attendance])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const ok = await runAction(
      () =>
        apiClient.put(`/attendance/${attendance!.id}/justification`, {
          reason: reason.trim(),
          ...(certificate.trim() && { certificate: certificate.trim() }),
        }),
      "Inasistencia justificada"
    )
    setSaving(false)
    if (ok) {
      onClose()
      onSaved()
    }
  }

  return (
    <Dialog open={!!attendance} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Justificar inasistencia del {attendance?.date}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Motivo" htmlFor="j-reason">
            <Textarea id="j-reason" value={reason} onChange={(e) => setReason(e.target.value)} required />
          </Field>
          <Field label="Certificado (opcional)" htmlFor="j-certificate">
            <Input id="j-certificate" value={certificate} onChange={(e) => setCertificate(e.target.value)} />
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving || !reason.trim()}>
              {saving ? "Guardando..." : "Justificar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// Attendance history of one student in the commission, with justification of absences.
export default function AttendanceHistory({
  roster,
  canJustify,
  refreshKey,
}: {
  roster: CourseResult[]
  canJustify: boolean
  refreshKey: number
}) {
  const [enrollmentId, setEnrollmentId] = useState("")
  const [justifying, setJustifying] = useState<AttendanceResponse | null>(null)
  const history = useFetch<HistoryResponse>(enrollmentId ? `/enrollments/${enrollmentId}/attendance` : null)
  const { reload } = history

  // Reload after attendance is registered elsewhere on the page.
  useEffect(() => {
    if (refreshKey > 0) reload()
  }, [refreshKey, reload])

  const h = history.data
  const rows = [...(h?.attendances ?? [])].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Historial por alumno</CardTitle>
        <NativeSelect className="max-w-sm" value={enrollmentId} onChange={(e) => setEnrollmentId(e.target.value)}>
          <option value="">Seleccionar alumno...</option>
          {roster.map((r) => (
            <option key={r.enrollmentId} value={r.enrollmentId}>
              {r.student}
            </option>
          ))}
        </NativeSelect>
      </CardHeader>
      {enrollmentId && (
        <CardContent className="space-y-4">
          {h && (
            <div className="flex flex-wrap gap-4 text-sm">
              <span>Clases dictadas: {h.classesHeld}</span>
              <span>Presentes: {h.present}</span>
              <span>Ausentes: {h.absent}</span>
              <span>Justificadas: {h.justified}</span>
              <span>Asistencia: {formatPercentage(h.percentage)}</span>
              <Badge variant={h.condition === "REGULAR" ? "default" : "secondary"}>{conditionLabels[h.condition]}</Badge>
            </div>
          )}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead>Certificado</TableHead>
                {canJustify && <TableHead />}
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableState
                colSpan={canJustify ? 5 : 4}
                loading={history.loading}
                error={history.error}
                empty={rows.length === 0}
                emptyMessage="Sin registros de asistencia."
              />
              {!history.loading &&
                rows.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell>{a.date}</TableCell>
                    <TableCell>
                      <Badge variant={a.status === "ABSENT" ? "destructive" : a.status === "JUSTIFIED" ? "secondary" : "default"}>
                        {attendanceStatusLabels[a.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{a.reason ?? "—"}</TableCell>
                    <TableCell className="text-sm">{a.certificate ?? "—"}</TableCell>
                    {canJustify && (
                      <TableCell>
                        {a.status === "ABSENT" && (
                          <Button variant="outline" size="sm" onClick={() => setJustifying(a)}>
                            Justificar
                          </Button>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      )}
      <JustifyDialog attendance={justifying} onClose={() => setJustifying(null)} onSaved={reload} />
    </Card>
  )
}
