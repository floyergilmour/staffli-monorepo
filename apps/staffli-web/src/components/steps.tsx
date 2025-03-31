import React from "react"
// 1. Import whichever icons you'd like to use:
import { Lightbulb, ShoppingBag, Mail, Brush } from "lucide-react"

interface Step {
  // We'll store the icon as a React component, not a string
  icon: React.ElementType
  title: string
  description: string
}

const steps: Step[] = [
  {
    icon: Lightbulb,
    title: "1. Bestäm",
    description: "Vilka karaktärer och miljöer vill du ha?"
  },
  {
    icon: ShoppingBag,
    title: "2. Beställ",
    description: "Klicka hem din alldeles egna målarbok"
  },
  {
    icon: Mail,
    title: "3. Ta emot",
    description: "Målarboken skapas, trycks i ett enda exemplar och skickas till dig"
  },
  {
    icon: Brush,
    title: "4. Måla",
    description: "Njut av en lugn stund med din personliga målarbok"
  }
]

export function Steps() {
  return (
    <div className="flex flex-col items-center justify-center space-y-8">
    <h1 className="text-primary text-3xl font-bold text-center mb-4">Vägen till dina drömmars målarbok</h1>
      {steps.map((step, index) => {
        const Icon = step.icon // We'll render the icon component
        return (
          <div key={index} className="flex flex-col items-center text-center max-w-sm">
            <Icon className="mb-2 h-12 w-12" />

            <h2 className="font-bold text-2xl mb-1">{step.title}</h2>

            <p className="text-lg text-foreground/80">{step.description}</p>
          </div>
        )
      })}
    </div>
  )
}