import "./background.css"
import { cn } from "@staffli/ui/lib/utils"

type Props = {
  children?: React.ReactNode
  className?: string
}

function getRandomElement(): string {
  const backgroundClasses = [
    "diagonal-wavy-pattern",
    "vertical-wavy-pattern",
    // "triangle-pattern-purple",
    // "triangle-pattern-pink",
    "triangle-pattern-purple-pink"
  ]
  const randomIndex = Math.floor(Math.random() * backgroundClasses.length)
  return backgroundClasses[randomIndex]
}

export default function BackgroundPattern(props: Props) {
  const { className, children } = props
  return (
    <div
      className={cn(
        "100vh min-h-[calc(100vh-65px)]",
        getRandomElement(),
        className
      )}
    >
      {children}
    </div>
  )
}
