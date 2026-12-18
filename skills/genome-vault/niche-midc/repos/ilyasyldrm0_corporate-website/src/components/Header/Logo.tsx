import { Sparkle } from "lucide-react"

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-bold text-2xl text-primary">
      <Sparkle className="w-7 h-7" />
      <span>Nova</span>
    </span>
  )
}
