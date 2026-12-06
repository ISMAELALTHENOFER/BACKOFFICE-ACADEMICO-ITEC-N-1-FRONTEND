"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"
import { useFetch } from "@/hooks/use-fetch"
import type { AuditEntry } from "@/lib/types"

const LIMIT = 8

export default function RecentActivity() {
  const { user } = useAuth()
  const isManager = user?.role === "ADMIN" || user?.role === "STAFF"
  const { data, loading, error } = useFetch<AuditEntry[]>(isManager ? "/audit-logs" : null)

  if (!isManager) {
    return user?.role === "STUDENT" ? (
      <Card>
        <CardContent className="p-6 flex items-center justify-between gap-4">
          <p className="text-gray-700">Consulte el estado de sus cursadas, promedios y asistencia.</p>
          <Button asChild>
            <Link href="/dashboard/mi-situacion">Ver mi situación académica</Link>
          </Button>
        </CardContent>
      </Card>
    ) : null
  }

  // shortcut: the audit endpoint is not paginated, so the latest entries are picked on the client.
  const latest = [...(data ?? [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, LIMIT)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Actividad reciente</CardTitle>
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/auditoria">Ver auditoría</Link>
        </Button>
      </CardHeader>
      <CardContent>
        {loading && <p className="text-gray-500">Cargando...</p>}
        {error && <p className="text-red-600">{error}</p>}
        {!loading && !error && latest.length === 0 && <p className="text-gray-500">No hay actividad registrada.</p>}
        <div className="space-y-4">
          {latest.map((entry) => (
            <div key={entry.id} className="flex items-center gap-4">
              <div className="flex-1 space-y-1">
                <p className="text-sm font-medium">
                  {entry.action} · {entry.entity}
                  {entry.entityId !== null && ` #${entry.entityId}`}
                </p>
                <p className="text-xs text-gray-500">por {entry.username}</p>
              </div>
              <div className="text-xs text-gray-400">{entry.date.replace("T", " ").slice(0, 16)}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
