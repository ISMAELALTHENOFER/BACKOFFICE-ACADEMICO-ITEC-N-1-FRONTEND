// Types of the backend API contract (BackOffice Web).

export type Role = "ADMIN" | "STAFF" | "TEACHER" | "STUDENT"
export type PersonStatus = "ACTIVE" | "INACTIVE"
export type SubjectStatus = "ACTIVE" | "INACTIVE"
export type RecordStatus = "OPEN" | "CLOSED"
export type AttendanceStatus = "PRESENT" | "ABSENT" | "JUSTIFIED"
export type AssessmentType = "PRACTICAL_ASSIGNMENT" | "MIDTERM" | "MAKEUP" | "FINAL"
export type CourseStatus = "IN_PROGRESS" | "REGULAR" | "PROMOTED" | "PASSED" | "FAILED" | "RETAKE" | "DROPPED"
export type DayOfWeek = "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY"

export type UserResponse = {
  id: number
  username: string
  name: string
  lastName: string
  dni: string
  email: string
  phone: string
  roles: Role[]
  active: boolean
}

export type StudentResponse = {
  id: number
  userId: number
  username: string
  name: string
  lastName: string
  dni: string
  email: string
  phone: string
  status: PersonStatus
  updatedAt: string
}

export type TeacherResponse = StudentResponse

export type StudentCareerResponse = {
  id: number
  studentId: number
  careerId: number
  careerName: string
  studyPlanId: number
  studyPlanName: string
  enrollmentYear: number
}

export type CareerResponse = { id: number; name: string }
export type StudyPlanResponse = { id: number; careerId: number; name: string; startDate: string; endDate: string }
export type SemesterResponse = { id: number; year: number; number: number; startDate: string; endDate: string }
export type TimeSlotResponse = { id: number; number: number; startTime: string; endTime: string }

export type SubjectResponse = {
  id: number
  code: string
  name: string
  studyPlanId: number
  year: number
  semester: number
  status: SubjectStatus
}

export type PrerequisiteResponse = { id: number; code: string; name: string }

export type CommissionResponse = {
  id: number
  subjectId: number
  subjectCode: string
  subjectName: string
  semesterId: number
  semesterYear: number
  semesterNumber: number
  teacherId: number
  teacherName: string
  attendanceClosed: boolean
}

export type ScheduleResponse = { id: number; commissionId: number; dayOfWeek: DayOfWeek; timeSlotIds: number[] }

export type EnrollmentResponse = {
  id: number
  studentCareerId: number
  studentId: number
  studentName: string
  commissionId: number
  subjectId: number
  subjectName: string
  status: CourseStatus
  attendancePercentage: number | null
  enrolledAt: string
}

export type AttendanceResponse = {
  id: number
  enrollmentId: number
  scheduleId: number
  date: string
  status: AttendanceStatus
  reason: string | null
  certificate: string | null
}

export type HistoryResponse = {
  enrollmentId: number
  classesHeld: number
  present: number
  absent: number
  justified: number
  percentage: number | null
  condition: "REGULAR" | "NOT_REGULAR" | "NO_RECORDS"
  attendances: AttendanceResponse[]
}

export type CourseConditionResponse = {
  enrollmentId: number
  status: CourseStatus
  attendancePercentage: number | null
}

export type ExamView = {
  id: number
  commissionId: number
  type: AssessmentType
  date: string
  description: string
  makeupOfId: number | null
}

export type GradeView = { id: number; examId: number; enrollmentId: number; value: number; date: string }
export type GradeResult = { enrollmentId: number; gradeId: number | null; value: number; error: string | null }

export type FinalRecordView = {
  id: number
  examId: number
  commissionId: number
  date: string
  description: string
  status: RecordStatus
  closedAt: string | null
  closedBy: string | null
}

export type CourseResult = {
  enrollmentId: number
  studentId: number
  student: string
  subject: string
  commissionId: number
  status: CourseStatus
  average: number | null
}

export type AttendanceReport = {
  message: string | null
  rows: { studentId: number; student: string; percentage: number | null; regular: boolean }[]
}

export type PerformanceReport = { message: string | null; courses: CourseResult[] }

export type AtRiskStudent = {
  studentId: number
  student: string
  attendancePercentage: number | null
  average: number | null
  risks: string[]
}

export type AuditEntry = {
  id: number
  action: string
  entity: string
  entityId: number | null
  oldValue: string | null
  newValue: string | null
  reason: string | null
  username: string
  date: string
}

export type AcademicStatus = {
  message: string | null
  courses: {
    career: string
    result: CourseResult
    attendancePercentage: number | null
    present: number
    absent: number
    justified: number
  }[]
}

// Legacy mock shape still used by components/students/students-table.tsx.
export interface Student {
  id: number
  name: string
  dni: string
  email: string
  phone: string
  enrollmentDate: string
  status: "ACTIVE" | "INACTIVE"
  academicStatus: "REGULAR" | "IRREGULAR"
}
