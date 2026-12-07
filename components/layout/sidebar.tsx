"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Home,
  Users,
  GraduationCap,
  BookOpen,
  Calendar,
  ClipboardCheck,
  BarChart3,
  ClipboardList,
  History,
  Library,
  UserCog,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  FileText,
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home, roles: ["ADMIN", "STAFF", "TEACHER", "STUDENT"] },
  { name: "Mi situación académica", href: "/dashboard/mi-situacion", icon: GraduationCap, roles: ["STUDENT"] },
  { name: "Usuarios", href: "/dashboard/usuarios", icon: UserCog, roles: ["ADMIN", "STAFF"] },
  { name: "Alumnos", href: "/dashboard/alumnos", icon: Users, roles: ["ADMIN", "STAFF"] },
  { name: "Profesores", href: "/dashboard/profesores", icon: GraduationCap, roles: ["ADMIN", "STAFF"] },
  { name: "Catálogo académico", href: "/dashboard/catalogo", icon: Library, roles: ["ADMIN", "STAFF"] },
  { name: "Materias", href: "/dashboard/materias", icon: BookOpen, roles: ["ADMIN", "STAFF"] },
  { name: "Comisiones", href: "/dashboard/comisiones", icon: Calendar, roles: ["ADMIN", "STAFF", "TEACHER"] },
  { name: "Inscripciones", href: "/dashboard/inscripciones", icon: ClipboardList, roles: ["ADMIN", "STAFF"] },
  { name: "Asistencias", href: "/dashboard/asistencias", icon: UserCheck, roles: ["ADMIN", "STAFF", "TEACHER"] },
  { name: "Calificaciones", href: "/dashboard/calificaciones", icon: ClipboardCheck, roles: ["ADMIN", "STAFF", "TEACHER"] },
  { name: "Actas de final", href: "/dashboard/actas", icon: FileText, roles: ["ADMIN", "STAFF", "TEACHER"] },
  { name: "Reportes", href: "/dashboard/reportes", icon: BarChart3, roles: ["ADMIN", "STAFF", "TEACHER"] },
  { name: "Auditoría", href: "/dashboard/auditoria", icon: History, roles: ["ADMIN", "STAFF"] },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()
  const { user } = useAuth()

  const filteredNavigation = navigation.filter((item) => user?.role && item.roles.includes(user.role))

  // Send the user back to the dashboard when they open, by URL, a module their role cannot use.
  // The backend still rejects the requests; this only avoids showing an empty screen.
  const router = useRouter()
  const forbidden =
    !!user?.role && navigation.some((item) => item.href !== "/dashboard" && pathname.startsWith(item.href) && !item.roles.includes(user.role))
  useEffect(() => {
    if (forbidden) router.replace("/dashboard")
  }, [forbidden, router])

  return (
    <div className={cn("bg-white shadow-lg transition-all duration-300 ease-in-out", collapsed ? "w-16" : "w-64")}>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-4 border-b">
          {!collapsed && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900">ITEC N°1</h2>
              <p className="text-sm text-gray-500">Backoffice</p>
            </div>
          )}
          <Button variant="ghost" size="sm" onClick={() => setCollapsed(!collapsed)} className="p-2">
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {filteredNavigation.map((item) => {
            const isActive = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href)
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className={cn("w-full justify-start", collapsed ? "px-2" : "px-4")}
                >
                  <item.icon className="h-5 w-5" />
                  {!collapsed && <span className="ml-3">{item.name}</span>}
                </Button>
              </Link>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
