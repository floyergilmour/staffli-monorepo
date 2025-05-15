import { useForm, UseFormSetValue } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Form,
  FormControl, FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@staffli/ui/components/form"
import { Input } from "@staffli/ui/components/input"
import { Button } from "@staffli/ui/components/button"
import { ShoppingBag, Wand2 } from "lucide-react"
import { isTestEnv } from "../../lib/utils"
import useCartStore from "../../stores/cart-store"
import { toast } from "sonner"
import useGenerateImage from "./use-generate-image"
import { CartItem, CartItemSchema } from "@staffli/commons/schemas/cart-item"
import { useEffect, useState } from "react"
import { cn } from "@staffli/ui/lib/utils"
import { trackEvent } from "src/lib/analytics"
import { Badge } from "@staffli/ui/components/badge"
import MultipleSelector from "./multi-select.tsx"
import { usePreviewStore } from "../../stores/preview-store.ts"

const DEFAULT_CART_ITEM: CartItem = {
  price: 29900,
  currency: "SEK",
  quantity: 1,
  preferences: {
    title: "",
    theme: "",
    characters: [],
    style: "cute and comfy",
    number_of_images: 24
  },
  product_name: "Målarbok",
  product_id: "0"
}

const fieldDescriptions = {
  title: {
    text: "Titel på boken (kommer synas på framsidan)",
    examples: ["Valter", "Stella", "Henry & Elmer"],
    additional: "Max 13 tecken"
  },
  theme: {
    text: "Omgivningen figurerna befinner sig i",
    examples: ["Öken", "rymden", "sagoland"],
    additional: "Separera med kommatecken om fler än en"
  },
  characters: {
    text: "Figurer som ska vara med i boken",
    examples: ["dinosaurier", "prinsessor", "grodor och enhörningar"],
    additional: "Separera med kommatecken om fler än en"
  }
}

type InputWithDescriptionProps = {
  field: any
  label: string
  description: {
    text: string
    examples: string[]
    additional?: string
  }
  disabled?: boolean
}
const InputWithDescription = ({
  field,
  label,
  description,
  disabled
}: InputWithDescriptionProps) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div>
      <FormLabel>{label}</FormLabel>
          <div
            onBlur={() => setIsOpen(false)}
            className="w-full flex flex-col gap-y-3"
          >
            <FormControl>
              <Input
                className="hover:outline-0"
                disabled={disabled}
                placeholder={description.text}
                type="text"
                {...field}
                onFocus={() => setIsOpen(true)}
                onBlur={(e) => {
                  field.onBlur(e)
                }}
              />
            </FormControl>
            <FormDescription className={cn(isOpen ? "opacity-100" : "opacity-0")}>
              <span className="flex gap-x-2 items-center">
                Exempel
                {description.examples.map((item, idx) => (
                  <Badge key={item + idx} variant="outline">{item}</Badge>
                ))}
              </span>
            </FormDescription>
          </div>
    </div>
  )
}

const MultiSelector = ({ setValue, characters}: {characters: string[], setValue: UseFormSetValue<CartItem>}) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div>
      <FormLabel>Figurer</FormLabel>
      <div
        onBlur={() => setIsOpen(false)}
        onFocus={() => setIsOpen(true)}
        className="w-full flex flex-col gap-y-3"
      >
        <MultipleSelector
          value={characters?.map((char) => ({ value: char, label: char }))}
          onChange={(options) => {
            const updatedCharacters = options.map((option) => option.value)
            setValue("preferences.characters", updatedCharacters, {
              shouldValidate: true
            })
          }}
          defaultOptions={[]}
          placeholder="Lägg till figurer"
          creatable
        />
        <FormDescription className={cn(isOpen ? "opacity-100" : "opacity-0")}>
          <span className="flex gap-x-2 items-center">
            Exempel
            {
              ["dinosaurier", "prinsessor", "enhörningar"]
                .map((item, idx) => (
                  <Badge key={item + idx} variant="outline">{item}</Badge>
                ))
            }
          </span>
        </FormDescription>
      </div>
    </div>
  )
}


type Props = {
  setIsloading: (value: boolean) => void
}

export default function CreateBookForm(props: Props) {
  const { setIsloading } = props
  const { addToCart } = useCartStore()
  const { selectedPreference } = usePreviewStore()
  const form = useForm<CartItem>({
    resolver: zodResolver(CartItemSchema),
    defaultValues: isTestEnv()
      ? {
          ...DEFAULT_CART_ITEM,
          preferences: {
            title: isTestEnv() ? "Donny" : "",
            theme: isTestEnv() ? "Rymden" : "",
            characters: isTestEnv() ? ["Enhörningar"] : [],
            style: "cute and comfy",
            number_of_images: 24
          }
        }
      : DEFAULT_CART_ITEM
  })

  useEffect(() => {
    if (selectedPreference) {
      form.setValue("preferences.characters", selectedPreference.characters)
      form.setValue("preferences.theme", selectedPreference.theme)
      form.setValue("preferences.title", selectedPreference.title)
      form.setValue("preferences.style", selectedPreference.style)
    }
  }, [selectedPreference])

  const { isValid } = form.formState
  const { setValue, watch } = form

  const characters = watch("preferences.characters") // Watch the current value of characters

  const { mutateAsync, isPending } = useGenerateImage()

  const disableFormActions = isPending || !isValid

  let buttonText = ""

  if (isValid){
    if(isPending){
      buttonText = "Blandar färger"
    } else {
      buttonText = "Skapa exempelbilder"
    }
  } else {
    buttonText = "Fyll i formuläret för att förhandsgranska"
  }

  async function handleSubmit() {
    setIsloading(true)
    try{
    const cart = CartItemSchema.safeParse(form.getValues())
    if (!cart.success) {
      toast.error(
        <div className="prose">
          <h3>Information saknas</h3>
          <span>Vänligen fyll i alla fält</span>
        </div>
      )
      return
    }

    trackEvent("Search", {
      currency: cart.data.currency,
      search_string: `${cart.data.preferences.title} | ${cart.data.preferences.theme} | ${cart.data.preferences.characters}`,
      value: DEFAULT_CART_ITEM.price,
    })

    await mutateAsync(cart.data.preferences)
    } finally {
      setIsloading(false)
    }
  }

  const handleAddToCart = () => {

    const cart = CartItemSchema.safeParse(form.getValues())
    if (!cart.success) {
      toast.error(
        <div className="prose">
          <h3>Information saknas</h3>
          <span>Vänligen fyll i alla fält</span>
        </div>
      )
      return
    }

    trackEvent("AddToCart", {
      content_ids: [cart.data.product_id],
      content_type: cart.data.product_name,
      value: cart.data.quantity * cart.data.price,
      currency: cart.data.currency,
      preferences: cart.data.preferences,
      contents: { id: cart.data.product_id, quantity: cart.data.quantity },
    })

    addToCart(cart.data)

    toast.success(
      <div className="prose">
        <h3>Tillagt i varukorgen</h3>
        <span>
          {cart.data.quantity} st målarbok om {cart.data.preferences.characters}{" "}
          i {cart.data.preferences.theme} tillagd i varukorgen
        </span>
      </div>
    )
  }

  return (
     <div className="relative">
      <div className={cn("absolute inset-0 flex flex-col gap-y-12 items-center justify-center z-[100] opacity-100 duration-700", !isPending && "opacity-0 hidden")}>
        <div className="preview-loader"/>
      </div>
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className={cn(isPending ? "opacity-10": "opacity-100", "space-y-3 max-w-3xl mx-auto duration-500")}
      >
        <FormMessage></FormMessage>
        <FormField
          control={form.control}
          name="preferences.title"
          render={({ field }) => (
            <FormItem>
              <InputWithDescription
                field={field}
                label="Titel på målarbok"
                description={fieldDescriptions.title}
                disabled={isPending}
              />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="preferences.theme"
          render={({ field }) => (
            <FormItem>
              <InputWithDescription
                field={field}
                label="Miljö"
                description={fieldDescriptions.theme}
                disabled={isPending}
              />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="preferences.characters"
          render={() => (
            <FormItem>
              <MultiSelector setValue={setValue} characters={characters ? characters : []}/>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="space-y-6">
        <div className="flex items-center gap-4 mt-6">
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <div className="flex gap-x-3 items-center">
                  <FormLabel>Antal böcker</FormLabel>
                  <FormControl>
                    <Input
                      disabled={isPending}
                      placeholder="1"
                      type="number"
                      onChange={(e) => {
                        const value =
                          e.target.value === "" ? "" : Number(e.target.value)
                        field.onChange(value)
                      }}
                      onBlur={field.onBlur}
                      name={field.name}
                      ref={field.ref}
                      className="max-w-20"
                    />
                  </FormControl>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            type="button"
            onClick={handleAddToCart}
            disabled={disableFormActions}
            className="ml-auto"
          >
            <ShoppingBag className="mr-2 h-4 w-4" />
            Lägg i varukorgen
          </Button>
        </div>
        <Button
          type="submit"
          className={`w-full transition duration-500 ease-in-out`}
          disabled={disableFormActions}
        >
          <>
            <Wand2
              className={cn("mr-2 h-4 w-4", isPending && "animate-spin")}
            />
            {buttonText}
          </>
        </Button>
        </div>
      </form>
    </Form>
    </div>
  )
}
