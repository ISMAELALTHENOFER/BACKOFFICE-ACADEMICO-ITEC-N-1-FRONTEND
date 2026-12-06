"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { NativeSelect } from "@/components/ui/native-select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import Field from "@/components/common/field"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import { dayLabels } from "@/lib/labels"
import type {
  CommissionResponse,
  DayOfWeek,
  SemesterResponse,
  SubjectResponse,
  TeacherResponse,
  TimeSlotResponse,
} from "@/lib/types"

function DialogShell({
  open,
  title,
  saving,
  disabled,
  onClose,
  onSubmit,
  children,
}: {
  open: boolean
  title: string
  saving: boolean
  disabled?: boolean
  onClose: () => void
  onSubmit: () => void
  children: React.ReactNode
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit()
          }}
        >
          {children}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving || disabled}>
              {saving ? "Guardando..." : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function TeacherOptions({ teachers }: { teachers: TeacherResponse[] }) {
  return (
    <>
      <option value="">Seleccionar...</option>
      {teachers
        .filter((t) => t.status === "ACTIVE")
        .map((t) => (
          <option key={t.id} value={t.id}>
            {t.lastName}, {t.name}
          </option>
        ))}
    </>
  )
}

export function CreateCommissionDialog({
  open,
  subjects,
  semesters,
  teachers,
  onClose,
  onSaved,
}: {
  open: boolean
  subjects: SubjectResponse[]
  semesters: SemesterResponse[]
  teachers: TeacherResponse[]
  onClose: () => void
  onSaved: () => void
}) {
  const [form, setForm] = useState({ subjectId: "", semesterId: "", teacherId: "" })
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    if (open) setForm({ subjectId: "", semesterId: "", teacherId: "" })
  }, [open])

  const submit = async () => {
    setSaving(true)
    const ok = await runAction(
      () =>
        apiClient.post("/commissions", {
          subjectId: Number(form.subjectId),
          semesterId: Number(form.semesterId),
          teacherId: Number(form.teacherId),
        }),
      "Comisión creada"
    )
    setSaving(false)
    if (ok) {
      onClose()
      onSaved()
    }
  }

  return (
    <DialogShell open={open} title="Nueva comisión" saving={saving} onClose={onClose} onSubmit={submit}>
      <Field label="Materia" htmlFor="c-subject">
        <NativeSelect id="c-subject" value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} required>
          <option value="">Seleccionar...</option>
          {subjects
            .filter((s) => s.status === "ACTIVE")
            .map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} - {s.name}
              </option>
            ))}
        </NativeSelect>
      </Field>
      <Field label="Cuatrimestre" htmlFor="c-semester">
        <NativeSelect id="c-semester" value={form.semesterId} onChange={(e) => setForm({ ...form, semesterId: e.target.value })} required>
          <option value="">Seleccionar...</option>
          {semesters.map((s) => (
            <option key={s.id} value={s.id}>
              {s.number}° cuatrimestre {s.year}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <Field label="Profesor" htmlFor="c-teacher">
        <NativeSelect id="c-teacher" value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })} required>
          <TeacherOptions teachers={teachers} />
        </NativeSelect>
      </Field>
    </DialogShell>
  )
}

export function ChangeTeacherDialog({
  commission,
  teachers,
  onClose,
  onSaved,
}: {
  commission: CommissionResponse | null
  teachers: TeacherResponse[]
  onClose: () => void
  onSaved: () => void
}) {
  const [teacherId, setTeacherId] = useState("")
  const [saving, setSaving] = useState(false)
  useEffect(() => setTeacherId(commission ? String(commission.teacherId) : ""), [commission])

  const submit = async () => {
    setSaving(true)
    const ok = await runAction(
      () => apiClient.put(`/commissions/${commission!.id}/teacher`, { teacherId: Number(teacherId) }),
      "Profesor asignado"
    )
    setSaving(false)
    if (ok) {
      onClose()
      onSaved()
    }
  }

  return (
    <DialogShell open={!!commission} title="Cambiar profesor" saving={saving} onClose={onClose} onSubmit={submit}>
      <Field label="Profesor" htmlFor="t-teacher">
        <NativeSelect id="t-teacher" value={teacherId} onChange={(e) => setTeacherId(e.target.value)} required>
          <TeacherOptions teachers={teachers} />
        </NativeSelect>
      </Field>
    </DialogShell>
  )
}

export function ScheduleDialog({
  commission,
  timeSlots,
  onClose,
}: {
  commission: CommissionResponse | null
  timeSlots: TimeSlotResponse[]
  onClose: () => void
}) {
  const [dayOfWeek, setDayOfWeek] = useState<DayOfWeek>("MONDAY")
  const [slotIds, setSlotIds] = useState<number[]>([])
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    if (commission) setSlotIds([])
  }, [commission])

  const toggle = (id: number) => setSlotIds(slotIds.includes(id) ? slotIds.filter((s) => s !== id) : [...slotIds, id])

  const submit = async () => {
    setSaving(true)
    const ok = await runAction(
      () => apiClient.post(`/commissions/${commission!.id}/schedules`, { dayOfWeek, timeSlotIds: slotIds }),
      "Horario agregado"
    )
    setSaving(false)
    if (ok) onClose()
  }

  return (
    <DialogShell
      open={!!commission}
      title={`Agregar horario a la comisión #${commission?.id}`}
      saving={saving}
      disabled={slotIds.length === 0}
      onClose={onClose}
      onSubmit={submit}
    >
      <Field label="Día" htmlFor="s-day">
        <NativeSelect id="s-day" value={dayOfWeek} onChange={(e) => setDayOfWeek(e.target.value as DayOfWeek)}>
          {Object.entries(dayLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </NativeSelect>
      </Field>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Franjas horarias</legend>
        {timeSlots.length === 0 && <p className="text-sm text-gray-500">No hay franjas cargadas en el catálogo.</p>}
        {timeSlots.map((t) => (
          <label key={t.id} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={slotIds.includes(t.id)} onChange={() => toggle(t.id)} />
            Franja {t.number}: {t.startTime.slice(0, 5)} a {t.endTime.slice(0, 5)}
          </label>
        ))}
      </fieldset>
    </DialogShell>
  )
}
