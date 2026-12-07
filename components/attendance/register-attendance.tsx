"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import Field from "@/components/common/field"
import TableState from "@/components/common/table-state"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import { dayLabels } from "@/lib/labels"
import type { CourseResult, DayOfWeek, ScheduleResponse, TimeSlotResponse } from "@/lib/types"

const WEEKDAYS: DayOfWeek[] = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"]
const dayOf = (date: string) => WEEKDAYS[new Date(`${date}T00:00:00`).getDay()]

type Mark = "PRESENT" | "ABSENT"

// Teacher form: one class (schedule + date) and a PRESENT/ABSENT mark per student.
// Sending the same schedule/date again overwrites the marks.
export default function RegisterAttendance({
  schedules,
  timeSlots,
  roster,
  loading,
  onSaved,
}: {
  schedules: ScheduleResponse[]
  timeSlots: TimeSlotResponse[]
  roster: CourseResult[]
  loading: boolean
  onSaved: () => void
}) {
  const [scheduleId, setScheduleId] = useState("")
  const [date, setDate] = useState("")
  const [marks, setMarks] = useState<Record<number, Mark>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setMarks(Object.fromEntries(roster.map((r) => [r.enrollmentId, "PRESENT" as Mark])))
  }, [roster])

  const schedule = schedules.find((s) => s.id === Number(scheduleId))
  const wrongDay = !!schedule && !!date && dayOf(date) !== schedule.dayOfWeek

  const slotsLabel = (s: ScheduleResponse) =>
    s.timeSlotIds
      .map((id) => timeSlots.find((t) => t.id === id))
      .filter(Boolean)
      .map((t) => `${t!.startTime.slice(0, 5)}-${t!.endTime.slice(0, 5)}`)
      .join(", ")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const ok = await runAction(
      () =>
        apiClient.post("/attendance", {
          scheduleId: Number(scheduleId),
          date,
          marks: roster.map((r) => ({ enrollmentId: r.enrollmentId, status: marks[r.enrollmentId] ?? "PRESENT" })),
        }),
      "Asistencia registrada"
    )
    setSaving(false)
    if (ok) {
      // Start the next class from a clean form.
      setDate("")
      setMarks(Object.fromEntries(roster.map((r) => [r.enrollmentId, "PRESENT" as Mark])))
      onSaved()
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tomar asistencia</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[260px]">
              <Field label="Horario" htmlFor="att-schedule">
                <NativeSelect id="att-schedule" value={scheduleId} onChange={(e) => setScheduleId(e.target.value)} required>
                  <option value="">{schedules.length === 0 ? "La comisión no tiene horarios" : "Seleccionar..."}</option>
                  {schedules.map((s) => (
                    <option key={s.id} value={s.id}>
                      {dayLabels[s.dayOfWeek]} {slotsLabel(s)}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
            </div>
            <Field label="Fecha" htmlFor="att-date">
              <Input id="att-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </Field>
          </div>
          {wrongDay && (
            <p className="text-sm text-red-600">La fecha debe caer un {dayLabels[schedule!.dayOfWeek].toLowerCase()}.</p>
          )}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Alumno</TableHead>
                <TableHead>Asistencia</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableState
                colSpan={2}
                loading={loading}
                error={null}
                empty={roster.length === 0}
                emptyMessage="La comisión no tiene alumnos inscriptos."
              />
              {!loading &&
                roster.map((r) => (
                  <TableRow key={r.enrollmentId}>
                    <TableCell className="font-medium">{r.student}</TableCell>
                    <TableCell>
                      <div className="flex gap-4" role="radiogroup" aria-label={`Asistencia de ${r.student}`}>
                        {(["PRESENT", "ABSENT"] as Mark[]).map((mark) => (
                          <label key={mark} className="flex items-center gap-1 text-sm">
                            <input
                              type="radio"
                              name={`mark-${r.enrollmentId}`}
                              checked={marks[r.enrollmentId] === mark}
                              onChange={() => setMarks({ ...marks, [r.enrollmentId]: mark })}
                            />
                            {mark === "PRESENT" ? "Presente" : "Ausente"}
                          </label>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>

          <Button type="submit" disabled={saving || wrongDay || roster.length === 0}>
            {saving ? "Guardando..." : "Guardar asistencia"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
