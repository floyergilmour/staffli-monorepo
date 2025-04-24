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
              role: "Farmor till 2",
              content:
                "Mina barnbarn älskade denna målarbok! Den är perfekt för deras ålder och de kan inte sluta färglägga. Jag älskar att se deras kreativitet blomstra."
            },
            {
              name: "Jacky. H",
              role: "Pappa",
              content:
                "Min dotter älskade att färglägga dessa sidor! De är så detaljerade och roliga. Jag rekommenderar starkt denna bok till alla föräldrar."
            },
            {
              name: "Josefine W.",
              role: "Gudmor",
              content:
                "Passade perfekt till mina gudbarns födelsedag! De älskade att färglägga och jag älskade att se dem ha så roligt. Tack för en fantastisk produkt!"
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
