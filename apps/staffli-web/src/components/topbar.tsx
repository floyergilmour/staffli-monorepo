import { Home, Info, Menu } from "lucide-react"
import { Link } from "@tanstack/react-router"
import { Button } from "@staffli/ui/components/button"
import { Sheet, SheetContent, SheetTrigger } from "@staffli/ui/components/sheet"
import { Cart } from "./cart.tsx"

const menuItems = [
  { name: "Home", to: "/", icon: Home },
  { name: "About", to: "/about", icon: Info }
] as const

export function TopBar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-end">
          <Link
            to="/"
            className="mr-6 flex items-center space-x-2 text-4xl font-bold"
          >
            staffli
          </Link>
          <nav className="hidden md:flex items-center space-x-6">
            {menuItems.map((item, index) => (
              <Link
                key={index}
                to={item.to}
                className="[&.active]:font-bold [&.active]:underline [&.active]:underline-offset-4"
              >
                {item.name}
              </Link>
            ))}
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
