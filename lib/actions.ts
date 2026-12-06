import { toast } from "sonner"
import { errorMessage } from "@/hooks/use-fetch"

// Runs a mutation and reports the result with a toast. Returns true on success.
export async function runAction(action: () => Promise<unknown>, successMessage: string) {
  try {
    await action()
    toast.success(successMessage)
    return true
  } catch (e) {
    toast.error(errorMessage(e))
    return false
  }
}
