import {
  RedirectToLogin,
  withAuthInfo,
  WithAuthInfoProps
} from "@propelauth/react"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "@staffli/ui/components/tabs"
import OrdersAdminPage from "./orders-admin/orders-admin-page.tsx"
import PreviewsPage from "./previews/previews-page.tsx"

function Page(props: WithAuthInfoProps) {
  const { isLoggedIn } = props

  if (!isLoggedIn) {
    return <RedirectToLogin />
  }

  return (
    <div className="mx-auto px-6 py-6">
      <Tabs defaultValue="orders">
        <TabsList className="mb-4">
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="previews">Previews</TabsTrigger>
        </TabsList>

        <TabsContent value="orders">
          <OrdersAdminPage />
        </TabsContent>
        <TabsContent value="previews">
          <PreviewsPage />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default withAuthInfo(Page)
