import type { AssessmentType, AttendanceStatus, CourseStatus, DayOfWeek, RecordStatus, Role } from "@/lib/types"

export const roleLabels: Record<Role, string> = {
  ADMIN: "Administrador",
  STAFF: "Personal administrativo",
  TEACHER: "Docente",
  STUDENT: "Alumno",
}

export const courseStatusLabels: Record<CourseStatus, string> = {
  IN_PROGRESS: "Cursando",
  REGULAR: "Regular",
  PROMOTED: "Promocionado",
  PASSED: "Aprobado",
  FAILED: "Desaprobado",
  RETAKE: "Recursa",
  DROPPED: "Abandonó",
}

export const attendanceStatusLabels: Record<AttendanceStatus, string> = {
  PRESENT: "Presente",
  ABSENT: "Ausente",
  JUSTIFIED: "Justificado",
}

export const assessmentTypeLabels: Record<AssessmentType, string> = {
  PRACTICAL_ASSIGNMENT: "Trabajo práctico",
  MIDTERM: "Parcial",
  MAKEUP: "Recuperatorio",
  FINAL: "Final",
}

export const recordStatusLabels: Record<RecordStatus, string> = {
  OPEN: "Abierta",
  CLOSED: "Cerrada",
}

export const dayLabels: Record<DayOfWeek, string> = {
  MONDAY: "Lunes",
  TUESDAY: "Martes",
  WEDNESDAY: "Miércoles",
  THURSDAY: "Jueves",
  FRIDAY: "Viernes",
  SATURDAY: "Sábado",
  SUNDAY: "Domingo",
}

export const formatPercentage = (value: number | null) => (value === null ? "—" : `${value.toFixed(1)}%`)
export const formatNumber = (value: number | null) => (value === null ? "—" : value.toFixed(2))
