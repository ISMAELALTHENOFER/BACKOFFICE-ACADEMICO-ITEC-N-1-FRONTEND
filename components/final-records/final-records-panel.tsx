"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import TableState from "@/components/common/table-state"
import PageHeader from "@/components/common/page-header"
import Field from "@/components/common/field"
import CommissionSelect from "@/components/common/commission-select"
import ReasonDialog from "@/components/common/reason-dialog"
import FinalRecordGrades from "@/components/final-records/final-record-grades"
import { Plus } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useFetch } from "@/hooks/use-fetch"
import { useRoster } from "@/hooks/use-roster"
import { confirmDialog } from "@/components/common/confirm-dialog"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import { recordStatusLabels } from "@/lib/labels"
import type { FinalRecordView } from "@/lib/types"

export default function FinalRecordsPanel() {
  const { user } = useAuth()
  const isTeacher = user?.role === "TEACHER"
  const [commissionId, setCommissionId] = useState("")
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [reopening, setReopening] = useState<FinalRecordView | null>(null)
  const [form, setForm] = useState({ date: "", description: "" })

  const records = useFetch<FinalRecordView[]>(commissionId ? `/final-records?commissionId=${commissionId}` : null)
  const roster = useRoster(commissionId)
  const selected = records.data?.find((r) => r.id === selectedId) ?? null

  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    const ok = await runAction(
      () => apiClient.post("/final-records", { commissionId: Number(commissionId), ...form }),
      "Acta de final creada"
    )
    if (ok) {
      setForm({ date: "", description: "" })
      records.reload()
    }
  }

  const close = async (record: FinalRecordView) => {
    const ok = await confirmDialog({
      title: "Cerrar acta",
      description: "Una vez cerrada no se podrán cargar ni modificar notas.",
      confirmLabel: "Cerrar acta",
    })
    if (!ok) return
    if (await runAction(() => apiClient.post(`/final-records/${record.id}/close`), "Acta cerrada")) {
      records.reload()
      roster.reload()
    }
  }

  const reopen = async (reason: string) => {
    const ok = await runAction(() => apiClient.post(`/final-records/${reopening!.id}/reopen`, { reason }), "Acta reabierta")
    if (ok) records.reload()
    return ok
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Actas de final" description="Mesas de examen final de cada comisión" />

      <CommissionSelect
        value={commissionId}
        onChange={(id) => {
          setCommissionId(id)
          setSelectedId(null)
        }}
      />

      {commissionId && (
        <Card>
          <CardHeader>
            <CardTitle>Actas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Descripción</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead>Cierre</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableState
                  colSpan={5}
                  loading={records.loading}
                  error={records.error}
                  empty={(records.data ?? []).length === 0}
                  emptyMessage="La comisión no tiene actas de final."
                />
                {!records.loading &&
                  records.data?.map((record) => (
                    <TableRow key={record.id} className={record.id === selectedId ? "bg-gray-100" : undefined}>
                      <TableCell>{record.date}</TableCell>
                      <TableCell>{record.description}</TableCell>
                      <TableCell>
                        <Badge variant={record.status === "OPEN" ? "default" : "secondary"}>{recordStatusLabels[record.status]}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {record.closedAt ? `${record.closedAt.replace("T", " ").slice(0, 16)} por ${record.closedBy}` : "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => setSelectedId(record.id)}>
                            {isTeacher && record.status === "OPEN" ? "Cargar notas" : "Ver notas"}
                          </Button>
                          {isTeacher && record.status === "OPEN" && (
                            <Button size="sm" onClick={() => close(record)}>
                              Cerrar
                            </Button>
                          )}
                          {!isTeacher && record.status === "CLOSED" && (
                            <Button variant="destructive" size="sm" onClick={() => setReopening(record)}>
                              Reabrir
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>

            {isTeacher && (
              <form onSubmit={create} className="flex flex-wrap items-end gap-3 border-t pt-4">
                <Field label="Fecha" htmlFor="f-date">
                  <Input id="f-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
                </Field>
                <div className="flex-1 min-w-[200px]">
                  <Field label="Descripción" htmlFor="f-description">
                    <Input
                      id="f-description"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      required
                    />
                  </Field>
                </div>
                <Button type="submit">
                  <Plus className="h-4 w-4 mr-2" />
                  Nueva acta
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      )}

      {selected && (
        <FinalRecordGrades
          key={selected.id}
          record={selected}
          roster={roster.data ?? []}
          canEdit={isTeacher}
          onChanged={roster.reload}
        />
      )}

      <ReasonDialog
        open={!!reopening}
        title="Reabrir acta de final"
        description="El cambio queda registrado en la auditoría."
        onClose={() => setReopening(null)}
        onConfirm={reopen}
      />
    </div>
  )
}
