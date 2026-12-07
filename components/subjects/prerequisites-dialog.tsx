"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { NativeSelect } from "@/components/ui/native-select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import TableState from "@/components/common/table-state"
import { Plus, Trash2 } from "lucide-react"
import { useFetch } from "@/hooks/use-fetch"
import { confirmDialog } from "@/components/common/confirm-dialog"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import type { PrerequisiteResponse, SubjectResponse } from "@/lib/types"

export default function PrerequisitesDialog({
  subject,
  subjects,
  onClose,
}: {
  subject: SubjectResponse | null
  subjects: SubjectResponse[]
  onClose: () => void
}) {
  const [selected, setSelected] = useState("")
  const fetched = useFetch<PrerequisiteResponse[]>(subject ? `/subjects/${subject.id}/prerequisites` : null)
  // Add/remove return the updated list, so it is kept locally after each change.
  const [list, setList] = useState<PrerequisiteResponse[]>([])
  useEffect(() => setList(fetched.data ?? []), [fetched.data])

  const candidates = subjects.filter(
    (s) => s.id !== subject?.id && s.studyPlanId === subject?.studyPlanId && !list.some((p) => p.id === s.id)
  )

  const change = async (action: () => Promise<{ data: PrerequisiteResponse[] }>, message: string) => {
    let updated: PrerequisiteResponse[] = list
    const ok = await runAction(async () => {
      updated = (await action()).data
    }, message)
    if (ok) {
      setList(updated)
      setSelected("")
    }
  }

  return (
    <Dialog open={!!subject} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Correlativas de {subject?.name}</DialogTitle>
        </DialogHeader>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Código</TableHead>
              <TableHead>Materia</TableHead>
              <TableHead className="w-16" />
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableState
              colSpan={3}
              loading={fetched.loading}
              error={fetched.error}
              empty={list.length === 0}
              emptyMessage="La materia no tiene correlativas."
            />
            {!fetched.loading &&
              list.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>{p.code}</TableCell>
                  <TableCell>{p.name}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      title="Quitar"
                      onClick={async () => {
                        const ok = await confirmDialog({
                          title: "Quitar correlativa",
                          description: `¿Quitar ${p.name} de las correlativas de ${subject!.name}?`,
                          confirmLabel: "Quitar",
                          destructive: true,
                        })
                        if (ok)
                          change(
                            () => apiClient.delete<PrerequisiteResponse[]>(`/subjects/${subject!.id}/prerequisites/${p.id}`),
                            "Correlativa quitada"
                          )
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>

        <div className="flex gap-2 border-t pt-4">
          <NativeSelect value={selected} onChange={(e) => setSelected(e.target.value)}>
            <option value="">Agregar correlativa...</option>
            {candidates.map((s) => (
              <option key={s.id} value={s.id}>
                {s.code} - {s.name}
              </option>
            ))}
          </NativeSelect>
          <Button
            disabled={!selected}
            onClick={() =>
              change(
                () =>
                  apiClient.post<PrerequisiteResponse[]>(`/subjects/${subject!.id}/prerequisites`, {
                    prerequisiteId: Number(selected),
                  }),
                "Correlativa agregada"
              )
            }
          >
            <Plus className="h-4 w-4 mr-2" />
            Agregar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
