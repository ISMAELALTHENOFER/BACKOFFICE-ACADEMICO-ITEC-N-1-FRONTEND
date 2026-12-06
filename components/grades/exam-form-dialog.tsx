"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import Field from "@/components/common/field"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import { assessmentTypeLabels } from "@/lib/labels"
import type { AssessmentType, ExamView } from "@/lib/types"

// FINAL exams are created through final records, not here.
const TYPES: AssessmentType[] = ["PRACTICAL_ASSIGNMENT", "MIDTERM", "MAKEUP"]

export default function ExamFormDialog({
  open,
  commissionId,
  exams,
  onClose,
  onSaved,
}: {
  open: boolean
  commissionId: string
  exams: ExamView[]
  onClose: () => void
  onSaved: () => void
}) {
  const [form, setForm] = useState({ type: "MIDTERM" as AssessmentType, date: "", description: "", makeupOfId: "" })
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    if (open) setForm({ type: "MIDTERM", date: "", description: "", makeupOfId: "" })
  }, [open])

  const midterms = exams.filter((e) => e.type === "MIDTERM")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const ok = await runAction(
      () =>
        apiClient.post("/exams", {
          commissionId: Number(commissionId),
          type: form.type,
          date: form.date,
          description: form.description,
          ...(form.type === "MAKEUP" && { makeupOfId: Number(form.makeupOfId) }),
        }),
      "Evaluación creada"
    )
    setSaving(false)
    if (ok) {
      onClose()
      onSaved()
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Nueva evaluación</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Tipo" htmlFor="x-type">
              <NativeSelect id="x-type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as AssessmentType })}>
                {TYPES.map((t) => (
                  <option key={t} value={t}>
                    {assessmentTypeLabels[t]}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Fecha" htmlFor="x-date">
              <Input id="x-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
            </Field>
          </div>
          {form.type === "MAKEUP" && (
            <Field label="Recupera el parcial" htmlFor="x-makeup">
              <NativeSelect id="x-makeup" value={form.makeupOfId} onChange={(e) => setForm({ ...form, makeupOfId: e.target.value })} required>
                <option value="">Seleccionar...</option>
                {midterms.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.date} - {m.description}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          )}
          <Field label="Descripción" htmlFor="x-description">
            <Input id="x-description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </Field>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando..." : "Guardar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
