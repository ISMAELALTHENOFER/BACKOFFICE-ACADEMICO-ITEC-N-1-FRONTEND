import { Badge } from "@/components/ui/badge"
import { courseStatusLabels } from "@/lib/labels"
import type { CourseStatus } from "@/lib/types"

const variants: Record<CourseStatus, "default" | "secondary" | "destructive" | "outline"> = {
  IN_PROGRESS: "outline",
  REGULAR: "secondary",
  PROMOTED: "default",
  PASSED: "default",
  FAILED: "destructive",
  RETAKE: "destructive",
  DROPPED: "secondary",
}

export default function CourseStatusBadge({ status }: { status: CourseStatus }) {
  return <Badge variant={variants[status]}>{courseStatusLabels[status]}</Badge>
}
