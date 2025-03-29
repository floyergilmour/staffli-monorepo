import { ComponentType } from "react"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "@staffli/ui/components/tabs"
import AboutUs from "./about-us.mdx"
import Cancellation from "./cancellation-policy.mdx"
import Refund from "./refund-policy.mdx"
import TOC from "./terms-and-conditions.mdx"
import { MDXProvider } from "@mdx-js/react"
import { Button } from "@staffli/ui/components/button"
import { ArrowLeft } from "lucide-react"

function StyledMarkdown(props: { child: ComponentType }) {
  return (
    <div className="prose-sm md:prose">
      <MDXProvider>
        <props.child />
      </MDXProvider>
    </div>
  )
}

export default function About() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Button onClick={() => window.history.back()}>
        <ArrowLeft></ArrowLeft>
      </Button>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-center w-full">
          <Tabs defaultValue="about">
            <TabsList className="flex items-center flex-wrap h-auto space-y-1 justify-center w-full mb-10 bg-transparent">
              <TabsTrigger
                className="data-[state=active]:bg-primary data-[state=active]:text-background"
                value="about"
              >
                Om oss
              </TabsTrigger>
              <TabsTrigger
                className="data-[state=active]:bg-primary data-[state=active]:text-background"
                value="cancelation_policy"
              >
                Avbeställningspolicy
              </TabsTrigger>
              <TabsTrigger
                className="data-[state=active]:bg-primary data-[state=active]:text-background"
                value="refund_policy"
              >
                Returer & återbetalningspolicy
              </TabsTrigger>
              <TabsTrigger
                className="data-[state=active]:bg-primary data-[state=active]:text-background"
                value="terms_and_conditions"
              >
                Användarvillkor
              </TabsTrigger>
            </TabsList>
            <TabsContent value="about">
              <StyledMarkdown child={AboutUs} />
            </TabsContent>
            <TabsContent value="cancelation_policy">
              <StyledMarkdown child={Cancellation} />
            </TabsContent>
            <TabsContent value="refund_policy">
              <StyledMarkdown child={Refund} />
            </TabsContent>
            <TabsContent value="terms_and_conditions">
              <StyledMarkdown child={TOC} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
