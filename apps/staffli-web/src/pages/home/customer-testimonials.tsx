import { Star } from "lucide-react"

export function CustomerTestimonials() {
  return (
    <section id="testimonials" className="py-16 md:py-24">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Vad våra <span className="text-primary">kunder</span> säger
          </h2>
          <p className="mt-4 text-xl text-muted-foreground max-w-3xl mx-auto">
            Anslut dig till de många nöjda kunder som älskar våra produkter
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              name: "Katarina. O",
              role: "Farmor till två",
              content:
                "Mina barnbarn blev helt överlyckliga över sina målarböcker! Att de kunde få just sina favoritmotiv gjorde det till en riktigt personlig present."
            },
            {
              name: "Josefine W.",
              role: "Hobbyfärgläggare",
              content:
                "Jag beställde en bok med mitt favorittema och det blev precis rätt. Att få färglägga något som känns personligt gör hela stunden mer meningsfull. Det har blivit min dagliga paus från allt brus."
            },
            {
              name: "Jacky. H",
              role: "Pappa",
              content:
                "Det här var en fullträff. Min dotter fastnade direkt för målarboken och ville inte sluta. Högsta betyg från både henne och mig!"
            }
          ].map((testimonial, index) => (
            <div
              key={index}
              className="rounded-xl border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className="h-5 w-5 fill-yellow-400 text-yellow-400"
                  />
                ))}
              </div>
              <section className="flex flex-col justify-between">
                <p className="text-muted-foreground">"{testimonial.content}"</p>
                <div className="mt-4 flex items-center gap-3">
                  <div>
                    <div className="font-medium">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
