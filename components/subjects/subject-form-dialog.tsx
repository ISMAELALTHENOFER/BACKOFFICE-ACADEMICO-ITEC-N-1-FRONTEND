"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import Field from "@/components/common/field"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import type { StudyPlanResponse, SubjectResponse } from "@/lib/types"

const emptyForm = { code: "", name: "", studyPlanId: "", year: "1", semester: "1" }

export default function SubjectFormDialog({
  open,
  subject,
  plans,
  onOpenChange,
  onSaved,
}: {
  open: boolean
  subject: SubjectResponse | null // null = create
  plans: StudyPlanResponse[]
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}) {
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open)
      setForm(
        subject
          ? {
              code: subject.code,
              name: subject.name,
              studyPlanId: String(subject.studyPlanId),
              year: String(subject.year),
              semester: String(subject.semester),
            }
          : emptyForm
      )
  }, [open, subject])

  const set = (key: keyof typeof emptyForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [key]: e.target.value })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const body = {
      code: form.code,
      name: form.name,
      studyPlanId: Number(form.studyPlanId),
      year: Number(form.year),
      semester: Number(form.semester),
    }
    setSaving(true)
    const ok = await runAction(
      () => (subject ? apiClient.put(`/subjects/${subject.id}`, body) : apiClient.post("/subjects", body)),
      subject ? "Materia actualizada" : "Materia creada"
    )
    setSaving(false)
    if (ok) {
      onOpenChange(false)
      onSaved()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{subject ? "Editar materia" : "Nueva materia"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <Field label="Código" htmlFor="code">
              <Input id="code" value={form.code} onChange={set("code")} required />
            </Field>
            <div className="col-span-2">
              <Field label="Nombre" htmlFor="subject-name">
                <Input id="subject-name" value={form.name} onChange={set("name")} required />
              </Field>
            </div>
          </div>
          <Field label="Plan de estudios" htmlFor="plan">
            <NativeSelect id="plan" value={form.studyPlanId} onChange={set("studyPlanId")} required>
              <option value="">Seleccionar...</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Año" htmlFor="year">
              <Input id="year" type="number" min={1} value={form.year} onChange={set("year")} required />
            </Field>
            <Field label="Cuatrimestre" htmlFor="semester">
              <Input id="semester" type="number" min={1} value={form.semester} onChange={set("semester")} required />
            </Field>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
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
