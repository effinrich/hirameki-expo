import { MicroTask } from "../../../types"

export interface UnstickMeModalProps {
  isOpen: boolean
  onClose: () => void
  tasks: MicroTask[]
  onStartFocus: (task: MicroTask) => void
  canUseAi: boolean
}
