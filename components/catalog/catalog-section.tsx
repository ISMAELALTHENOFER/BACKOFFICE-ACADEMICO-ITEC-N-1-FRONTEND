"use client"

import { useState, type ReactNode } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect } from "@/components/ui/native-select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import Field from "@/components/common/field"
import TableState from "@/components/common/table-state"
import { Plus } from "lucide-react"
import { useFetch } from "@/hooks/use-fetch"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"

export type CatalogField = {
  key: string
  label: string
  type: "text" | "number" | "date" | "time" | "select"
  options?: { value: number; label: string }[]
}

export type CatalogColumn<T> = { label: string; render: (row: T) => ReactNode }

// List + inline create form for a catalog endpoint (GET and POST on the same path).
export default function CatalogSection<T extends { id: number }>({
  title,
  endpoint,
  columns,
  fields,
  onCreated,
}: {
  title: string
  endpoint: string
  columns: CatalogColumn<T>[]
  fields: CatalogField[]
  onCreated?: () => void
}) {
  const emptyForm = Object.fromEntries(fields.map((f) => [f.key, ""]))
  const [form, setForm] = useState<Record<string, string>>(emptyForm)
  const [saving, setSaving] = useState(false)
  const { data, loading, error, reload } = useFetch<T[]>(endpoint)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const body = Object.fromEntries(
      fields.map((f) => {
        const value = form[f.key]
        if (f.type === "number" || f.type === "select") return [f.key, Number(value)]
        // Backend expects HH:mm:ss; <input type="time"> gives HH:mm
        if (f.type === "time") return [f.key, value.length === 5 ? `${value}:00` : value]
        return [f.key, value]
      })
    )
    setSaving(true)
    const ok = await runAction(() => apiClient.post(endpoint, body), `${title}: registro creado`)
    setSaving(false)
    if (ok) {
      setForm(emptyForm)
      reload()
      onCreated?.()
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((c) => (
                <TableHead key={c.label}>{c.label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableState colSpan={columns.length} loading={loading} error={error} empty={(data ?? []).length === 0} />
            {!loading &&
              data?.map((row) => (
                <TableRow key={row.id}>
                  {columns.map((c) => (
                    <TableCell key={c.label}>{c.render(row)}</TableCell>
                  ))}
                </TableRow>
              ))}
          </TableBody>
        </Table>

        <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3 border-t pt-4">
          {fields.map((f) => (
            <div key={f.key} className="min-w-[140px] flex-1">
              <Field label={f.label} htmlFor={`${endpoint}-${f.key}`}>
                {f.type === "select" ? (
                  <NativeSelect
                    id={`${endpoint}-${f.key}`}
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    required
                  >
                    <option value="">Seleccionar...</option>
                    {f.options?.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </NativeSelect>
                ) : (
                  <Input
                    id={`${endpoint}-${f.key}`}
                    type={f.type}
                    value={form[f.key]}
                    onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                    required
                  />
                )}
              </Field>
            </div>
          ))}
          <Button type="submit" disabled={saving}>
            <Plus className="h-4 w-4 mr-2" />
            {saving ? "Guardando..." : "Agregar"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
