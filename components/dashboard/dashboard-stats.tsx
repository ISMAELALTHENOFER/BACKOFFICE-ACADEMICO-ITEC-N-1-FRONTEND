"use client"

import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Calendar, GraduationCap, Users, type LucideIcon } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useCommissions } from "@/hooks/use-commissions"
import { useFetch } from "@/hooks/use-fetch"
import type { StudentResponse, SubjectResponse } from "@/lib/types"

function StatCard({ title, value, icon: Icon, href }: { title: string; value: number | undefined; icon: LucideIcon; href: string }) {
  return (
    <Link href={href}>
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
          <Icon className="h-4 w-4 text-gray-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value ?? "—"}</div>
        </CardContent>
      </Card>
    </Link>
  )
}

export default function DashboardStats() {
  const { user } = useAuth()
  const isManager = user?.role === "ADMIN" || user?.role === "STAFF"
  const canSeeCommissions = isManager || user?.role === "TEACHER"

  // Each list is only requested when the role is allowed to read it.
  const students = useFetch<StudentResponse[]>(isManager ? "/students" : null)
  const teachers = useFetch<StudentResponse[]>(isManager ? "/teachers" : null)
  const subjects = useFetch<SubjectResponse[]>(isManager ? "/subjects" : null)
  const commissions = useCommissions(canSeeCommissions)

  if (!canSeeCommissions) return null

  const active = (list: { status: string }[] | null) => list?.filter((x) => x.status === "ACTIVE").length

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {isManager && (
        <>
          <StatCard title="Alumnos activos" value={active(students.data)} icon={Users} href="/dashboard/alumnos" />
          <StatCard title="Profesores activos" value={active(teachers.data)} icon={GraduationCap} href="/dashboard/profesores" />
          <StatCard title="Materias activas" value={active(subjects.data)} icon={BookOpen} href="/dashboard/materias" />
        </>
      )}
      <StatCard
        title={isManager ? "Comisiones" : "Mis comisiones"}
        value={commissions.data?.length}
        icon={Calendar}
        href="/dashboard/comisiones"
      />
    </div>
  )
}
