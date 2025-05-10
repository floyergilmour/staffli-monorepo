
import Footer from "@staffli/ui/components/footer"
import { TopBar } from "../../components/topbar.tsx"

import ContactForm from "src/pages/contact/contactForm.tsx"

export default function Home() {

  return (
    <>
      <TopBar></TopBar>
      <div className="bg-gradient-to-b from-secondary/20 to-background">
        <ContactForm />
      </div>
        <Footer />
    </>
  )
}
