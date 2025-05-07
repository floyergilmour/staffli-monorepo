import { Menu, House, BookOpen, LucideIcon, MessageSquareMore } from "lucide-react"
import { Link } from "@tanstack/react-router"
import { Button } from "@staffli/ui/components/button"
import { Sheet, SheetContent, SheetTrigger } from "@staffli/ui/components/sheet"
import { Cart } from "./cart.tsx"

type MenuItem = {
  name: string
  to: string
  icon: LucideIcon
  active: boolean
}

const menuItems: MenuItem[] = [
  {
    name: "Hem",
    to: "/",
    icon: House,
    active: true
  },
  {
    name: "Kontakt",
    to: "/contact",
    icon: MessageSquareMore,
    active: true
  },
  {
    name: "Om oss",
    to: "/about",
    icon: BookOpen,
    active: true
  }
] as const

export function TopBar() {
  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-end gap-x-10">
          <Link
            to="/"
            className="mr-6 flex items-center space-x-2 text-4xl font-bold"
          >
            staffli
          </Link>
          <nav className="hidden md:flex items-center space-x-6 text-xl">
            {menuItems.map((item, index) =>
              item.active ? (
                <Link
                  disabled={!item.active}
                  key={index}
                  to={item.to}
                  className="[&.active]:font-bold [&.active]:underline [&.active]:underline-offset-4"
                >
                  {item.name}
                </Link>
              ) : (
                <Link
                  disabled={!item.active}
                  key={index}
                  to={item.to}
                  className="text-muted-foreground"
                >
                  <div className="relative inline-block">
                    <div>{item.name}</div>
                    <div className="absolute text-xs -top-2 -right-2 bg-primary text-background rounded-full px-0.5">
                      Kommer snart
                    </div>
                  </div>
                </Link>
              )
            )}
          </nav>
        </div>
        <div className="flex items-center space-x-2">
          <Cart />
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-4 w-4" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <nav className="flex flex-col space-y-4 text-2xl">
                {menuItems.map((item, index) => (
                  <Link
                    key={index}
                    to={item.to}
                    className="flex gap-x-3 items-center [&.active]:font-bold"
                  >
                    <item.icon className="h-6 w-6" />
                    {item.name}
                  </Link>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
