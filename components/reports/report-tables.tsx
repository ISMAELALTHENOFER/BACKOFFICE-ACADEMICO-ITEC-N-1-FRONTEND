"use client"

import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import TableState from "@/components/common/table-state"
import CourseStatusBadge from "@/components/common/course-status-badge"
import { useFetch } from "@/hooks/use-fetch"
import { formatNumber, formatPercentage } from "@/lib/labels"
import type { AtRiskStudent, AttendanceReport, CourseResult, PerformanceReport } from "@/lib/types"

export function AttendanceReportTable({ commissionId }: { commissionId: string }) {
  const { data, loading, error } = useFetch<AttendanceReport>(`/reports/attendance?commissionId=${commissionId}`)
  const rows = data?.rows ?? []
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Alumno</TableHead>
          <TableHead>Asistencia</TableHead>
          <TableHead>Condición</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableState colSpan={3} loading={loading} error={error} empty={rows.length === 0} emptyMessage={data?.message ?? undefined} />
        {!loading &&
          rows.map((r) => (
            <TableRow key={r.studentId}>
              <TableCell className="font-medium">{r.student}</TableCell>
              <TableCell>{formatPercentage(r.percentage)}</TableCell>
              <TableCell>
                <Badge variant={r.regular ? "default" : "destructive"}>{r.regular ? "Regular" : "No regular"}</Badge>
              </TableCell>
            </TableRow>
          ))}
      </TableBody>
    </Table>
  )
}

export function CourseResultsTable({
  results,
  loading,
  error,
  emptyMessage,
  showStudent = true,
}: {
  results: CourseResult[]
  loading: boolean
  error: string | null
  emptyMessage?: string
  showStudent?: boolean
}) {
  const columns = showStudent ? 4 : 3
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {showStudent && <TableHead>Alumno</TableHead>}
          <TableHead>Materia</TableHead>
          <TableHead>Estado</TableHead>
          <TableHead>Promedio</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableState colSpan={columns} loading={loading} error={error} empty={results.length === 0} emptyMessage={emptyMessage} />
        {!loading &&
          results.map((r) => (
            <TableRow key={r.enrollmentId}>
              {showStudent && <TableCell className="font-medium">{r.student}</TableCell>}
              <TableCell>{r.subject}</TableCell>
              <TableCell>
                <CourseStatusBadge status={r.status} />
              </TableCell>
              <TableCell>{formatNumber(r.average)}</TableCell>
            </TableRow>
          ))}
      </TableBody>
    </Table>
  )
}

export function PerformanceReportTable({ studentId }: { studentId: string }) {
  const { data, loading, error } = useFetch<PerformanceReport>(`/reports/performance?studentId=${studentId}`)
  return (
    <CourseResultsTable
      results={data?.courses ?? []}
      loading={loading}
      error={error}
      emptyMessage={data?.message ?? undefined}
      showStudent={false}
    />
  )
}

export function AtRiskReportTable({ commissionId }: { commissionId: string }) {
  const { data, loading, error } = useFetch<AtRiskStudent[]>(`/reports/at-risk?commissionId=${commissionId}`)
  const rows = data ?? []
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Alumno</TableHead>
          <TableHead>Asistencia</TableHead>
          <TableHead>Promedio</TableHead>
          <TableHead>Riesgos</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableState colSpan={4} loading={loading} error={error} empty={rows.length === 0} emptyMessage="No hay alumnos en riesgo." />
        {!loading &&
          rows.map((r) => (
            <TableRow key={r.studentId}>
              <TableCell className="font-medium">{r.student}</TableCell>
              <TableCell>{formatPercentage(r.attendancePercentage)}</TableCell>
              <TableCell>{formatNumber(r.average)}</TableCell>
              <TableCell>
                <ul className="list-disc list-inside text-sm">
                  {r.risks.map((risk) => (
                    <li key={risk}>{risk}</li>
                  ))}
                </ul>
              </TableCell>
            </TableRow>
          ))}
      </TableBody>
    </Table>
  )
}
