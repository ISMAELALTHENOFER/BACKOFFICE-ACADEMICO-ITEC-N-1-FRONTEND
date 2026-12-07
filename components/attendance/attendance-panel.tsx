"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import PageHeader from "@/components/common/page-header"
import CommissionSelect from "@/components/common/commission-select"
import ReasonDialog from "@/components/common/reason-dialog"
import RegisterAttendance from "@/components/attendance/register-attendance"
import AttendanceHistory from "@/components/attendance/attendance-history"
import { useAuth } from "@/hooks/use-auth"
import { useCommissions } from "@/hooks/use-commissions"
import { useFetch } from "@/hooks/use-fetch"
import { useRoster } from "@/hooks/use-roster"
import { confirmDialog } from "@/components/common/confirm-dialog"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import type { CourseConditionResponse, ScheduleResponse, TimeSlotResponse } from "@/lib/types"

export default function AttendancePanel() {
  const { user } = useAuth()
  const isTeacher = user?.role === "TEACHER"
  const [commissionId, setCommissionId] = useState("")
  const [reopenOpen, setReopenOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const commissions = useCommissions()
  const commission = commissions.data?.find((c) => c.id === Number(commissionId))
  const roster = useRoster(commissionId)
  const schedules = useFetch<ScheduleResponse[]>(isTeacher && commissionId ? `/commissions/${commissionId}/schedules` : null)
  const timeSlots = useFetch<TimeSlotResponse[]>(isTeacher ? "/time-slots" : null)

  const afterStatusChange = () => {
    commissions.reload()
    roster.reload()
    setRefreshKey((k) => k + 1)
  }

  const close = async () => {
    const ok = await confirmDialog({
      title: "Cerrar asistencia",
      description: "Se calcula la condición final de cada alumno y ya no se podrá registrar asistencia.",
      confirmLabel: "Cerrar asistencia",
    })
    if (!ok) return
    // The new course statuses show up in the roster after reloading.
    const closed = await runAction(
      () => apiClient.post<CourseConditionResponse[]>(`/commissions/${commissionId}/attendance/close`),
      "Asistencia cerrada: se calculó la condición de cada alumno"
    )
    if (closed) afterStatusChange()
  }

  const reopen = async (reason: string) => {
    const ok = await runAction(() => apiClient.post(`/commissions/${commissionId}/attendance/reopen`, { reason }), "Asistencia reabierta")
    if (ok) afterStatusChange()
    return ok
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Asistencias" description="Registro, justificación y cierre de asistencia por comisión" />

      <CommissionSelect value={commissionId} onChange={setCommissionId} />

      {commission && (
        <Card>
          <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Asistencia de la comisión:</span>
              <Badge variant={commission.attendanceClosed ? "secondary" : "default"}>
                {commission.attendanceClosed ? "Cerrada" : "Abierta"}
              </Badge>
            </div>
            {isTeacher && !commission.attendanceClosed && <Button onClick={close}>Cerrar asistencia</Button>}
            {!isTeacher && commission.attendanceClosed && (
              <Button variant="destructive" onClick={() => setReopenOpen(true)}>
                Reabrir asistencia
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {commission && isTeacher && !commission.attendanceClosed && (
        <RegisterAttendance
          schedules={schedules.data ?? []}
          timeSlots={timeSlots.data ?? []}
          roster={roster.data ?? []}
          loading={roster.loading || schedules.loading}
          onSaved={() => setRefreshKey((k) => k + 1)}
        />
      )}

      {commission && (
        <AttendanceHistory
          roster={roster.data ?? []}
          canJustify={!commission.attendanceClosed}
          refreshKey={refreshKey}
        />
      )}

      <ReasonDialog
        open={reopenOpen}
        title="Reabrir asistencia"
        description="Vuelve a abrir el registro de asistencia de la comisión. El cambio queda registrado en la auditoría."
        onClose={() => setReopenOpen(false)}
        onConfirm={reopen}
      />
    </div>
  )
}
