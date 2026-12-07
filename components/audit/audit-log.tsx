"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import TableState from "@/components/common/table-state"
import PageHeader from "@/components/common/page-header"
import Field from "@/components/common/field"
import { useFetch } from "@/hooks/use-fetch"
import type { AuditEntry } from "@/lib/types"

const emptyFilters = { from: "", to: "", username: "", entity: "" }

export default function AuditLog() {
  const [filters, setFilters] = useState(emptyFilters)
  // Applied filters only change on submit, so typing does not fire a request per key.
  const [applied, setApplied] = useState(emptyFilters)

  const params = new URLSearchParams(Object.entries(applied).filter(([, v]) => v.trim()))
  const query = params.toString()
  const { data, loading, error } = useFetch<AuditEntry[]>(`/audit-logs${query ? `?${query}` : ""}`)

  const set = (key: keyof typeof emptyFilters) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setFilters({ ...filters, [key]: e.target.value })

  return (
    <div className="space-y-6">
      <PageHeader title="Auditoría" description="Registro de cambios sensibles realizados en el sistema" />

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={(e) => {
              e.preventDefault()
              setApplied(filters)
            }}
          >
            <Field label="Desde" htmlFor="a-from">
              <Input id="a-from" type="date" value={filters.from} onChange={set("from")} />
            </Field>
            <Field label="Hasta" htmlFor="a-to">
              <Input id="a-to" type="date" value={filters.to} onChange={set("to")} />
            </Field>
            <Field label="Usuario" htmlFor="a-username">
              <Input id="a-username" value={filters.username} onChange={set("username")} />
            </Field>
            <Field label="Entidad" htmlFor="a-entity">
              <Input id="a-entity" value={filters.entity} onChange={set("entity")} />
            </Field>
            <Button type="submit">Buscar</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFilters(emptyFilters)
                setApplied(emptyFilters)
              }}
            >
              Limpiar
            </Button>
          </form>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Usuario</TableHead>
                <TableHead>Acción</TableHead>
                <TableHead>Entidad</TableHead>
                <TableHead>Valor anterior</TableHead>
                <TableHead>Valor nuevo</TableHead>
                <TableHead>Motivo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableState colSpan={7} loading={loading} error={error} empty={(data ?? []).length === 0} />
              {!loading &&
                data?.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="whitespace-nowrap">{entry.date.replace("T", " ").slice(0, 16)}</TableCell>
                    <TableCell>{entry.username}</TableCell>
                    <TableCell>{entry.action}</TableCell>
                    <TableCell>
                      {entry.entity}
                      {entry.entityId !== null && ` #${entry.entityId}`}
                    </TableCell>
                    <TableCell className="max-w-xs break-words text-sm">{entry.oldValue ?? "—"}</TableCell>
                    <TableCell className="max-w-xs break-words text-sm">{entry.newValue ?? "—"}</TableCell>
                    <TableCell className="text-sm">{entry.reason ?? "—"}</TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
