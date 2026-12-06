"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { NativeSelect } from "@/components/ui/native-select"
import PageHeader from "@/components/common/page-header"
import CommissionSelect from "@/components/common/commission-select"
import {
  AtRiskReportTable,
  AttendanceReportTable,
  CourseResultsTable,
  PerformanceReportTable,
} from "@/components/reports/report-tables"
import { Download } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useFetch } from "@/hooks/use-fetch"
import { useRoster } from "@/hooks/use-roster"
import apiClient from "@/lib/api-client"
import { runAction } from "@/lib/actions"
import type { StudentResponse } from "@/lib/types"

const REPORTS = {
  attendance: "Asistencia por comisión",
  "record-book": "Libro de actas",
  "at-risk": "Alumnos en riesgo",
  performance: "Rendimiento por alumno",
} as const

type ReportKey = keyof typeof REPORTS

export default function ReportsPanel() {
  const { user } = useAuth()
  const isTeacher = user?.role === "TEACHER"
  const [report, setReport] = useState<ReportKey>("attendance")
  const [commissionId, setCommissionId] = useState("")
  const [studentId, setStudentId] = useState("")

  // Record book doubles as the student list of a commission (teachers cannot list all students).
  const roster = useRoster(commissionId)
  const students = useFetch<StudentResponse[]>(!isTeacher && report === "performance" ? "/students" : null)

  const studentOptions = isTeacher
    ? Array.from(new Map((roster.data ?? []).map((r) => [r.studentId, r.student])).entries()).map(([id, name]) => ({ id, name }))
    : (students.data ?? []).map((s) => ({ id: s.id, name: `${s.lastName}, ${s.name}` }))

  const needsCommission = report !== "performance" || isTeacher

  const exportCsv = () =>
    runAction(
      () => apiClient.download(`/reports/record-book/export?commissionId=${commissionId}`, `record-book-${commissionId}.csv`),
      "Libro de actas exportado"
    )

  return (
    <div className="space-y-6">
      <PageHeader title="Reportes" description="Asistencia, rendimiento y libro de actas" />

      <div className="flex flex-wrap gap-2" role="tablist">
        {(Object.keys(REPORTS) as ReportKey[]).map((key) => (
          <Button
            key={key}
            role="tab"
            aria-selected={report === key}
            variant={report === key ? "default" : "outline"}
            onClick={() => {
              setReport(key)
              setStudentId("")
            }}
          >
            {REPORTS[key]}
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {needsCommission && (
          <CommissionSelect
            value={commissionId}
            onChange={(id) => {
              setCommissionId(id)
              setStudentId("")
            }}
          />
        )}
        {report === "performance" && (
          <NativeSelect className="max-w-xs" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
            <option value="">Seleccionar alumno...</option>
            {studentOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </NativeSelect>
        )}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{REPORTS[report]}</CardTitle>
          {report === "record-book" && commissionId && (
            <Button variant="outline" onClick={exportCsv}>
              <Download className="h-4 w-4 mr-2" />
              Exportar CSV
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {report === "performance" ? (
            studentId ? (
              <PerformanceReportTable key={studentId} studentId={studentId} />
            ) : (
              <p className="text-gray-500">Seleccione un alumno.</p>
            )
          ) : !commissionId ? (
            <p className="text-gray-500">Seleccione una comisión.</p>
          ) : report === "attendance" ? (
            <AttendanceReportTable key={commissionId} commissionId={commissionId} />
          ) : report === "at-risk" ? (
            <AtRiskReportTable key={commissionId} commissionId={commissionId} />
          ) : (
            <CourseResultsTable results={roster.data ?? []} loading={roster.loading} error={roster.error} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
