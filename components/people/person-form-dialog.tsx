"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import Field from "@/components/common/field"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import type { StudentResponse } from "@/lib/types"

const emptyForm = { username: "", password: "", name: "", lastName: "", dni: "", email: "", phone: "" }

// Create/edit form shared by students and teachers (same contract on /students and /teachers).
export default function PersonFormDialog({
  open,
  person,
  endpoint,
  entityLabel,
  onOpenChange,
  onSaved,
}: {
  open: boolean
  person: StudentResponse | null // null = create
  endpoint: "/students" | "/teachers"
  entityLabel: string
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}) {
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) setForm(person ? { ...emptyForm, ...pick(person) } : emptyForm)
  }, [open, person])

  const set = (key: keyof typeof emptyForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: e.target.value })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const { name, lastName, email, phone } = form
    setSaving(true)
    const ok = await runAction(
      () => (person ? apiClient.put(`${endpoint}/${person.id}`, { name, lastName, email, phone }) : apiClient.post(endpoint, form)),
      person ? `${entityLabel} actualizado` : `${entityLabel} creado`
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
          <DialogTitle>{person ? `Editar ${entityLabel.toLowerCase()}` : `Nuevo ${entityLabel.toLowerCase()}`}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!person && (
            <div className="grid grid-cols-2 gap-4">
              <Field label="Usuario" htmlFor="username">
                <Input id="username" value={form.username} onChange={set("username")} required />
              </Field>
              <Field label="Contraseña" htmlFor="password">
                <Input id="password" type="password" value={form.password} onChange={set("password")} required />
              </Field>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Nombre" htmlFor="name">
              <Input id="name" value={form.name} onChange={set("name")} required />
            </Field>
            <Field label="Apellido" htmlFor="lastName">
              <Input id="lastName" value={form.lastName} onChange={set("lastName")} required />
            </Field>
            <Field label="DNI" htmlFor="dni">
              {/* DNI can only be set on creation */}
              <Input id="dni" value={form.dni} onChange={set("dni")} required disabled={!!person} />
            </Field>
            <Field label="Teléfono" htmlFor="phone">
              <Input id="phone" value={form.phone} onChange={set("phone")} />
            </Field>
          </div>
          <Field label="Email" htmlFor="email">
            <Input id="email" type="email" value={form.email} onChange={set("email")} required />
          </Field>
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

function pick(p: StudentResponse) {
  return { name: p.name, lastName: p.lastName, dni: p.dni, email: p.email, phone: p.phone ?? "" }
}
