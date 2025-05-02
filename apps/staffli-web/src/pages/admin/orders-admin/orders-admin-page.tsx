import { useState } from "react"

import { DataTable } from "./data-table.tsx"
import { columns } from "./columns.tsx"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from "@staffli/ui/components/resizable"
import { columnsCompressed } from "./columns-compressed.tsx"
import useEnrichedOrders from "./use-enriched-orders.tsx"
import { DetailsPanel } from "./details-panel/details-panel.tsx"
import { WithAuthInfoProps, withAuthInfo, RedirectToLogin, useLogoutFunction } from "@propelauth/react"
import { Button } from "@staffli/ui/components/button"

export const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case "completed":
      return "bg-green-100 text-green-800"
    case "pending":
      return "bg-yellow-100 text-yellow-800"
    case "failed":
      return "bg-red-100 text-red-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

function OrdersAdminPage(props: WithAuthInfoProps) {

  const { isLoggedIn }= props

  const logout = useLogoutFunction()

  if (!isLoggedIn) {
   return <RedirectToLogin />
  }

  const [selectedOrderIndex, setSelectedOrderIndex] = useState<number | null>(
    null
  )
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const { data } = useEnrichedOrders()

  const handleViewDetails = (index: number) => {
    setSelectedOrderIndex(index)
    setIsDetailOpen(true)
  }

  if (!data) return null

  return (
    <div className="mx-auto px-6 py-6">
      <div className="flex items-center justify-between mb-4">
      <h1 className="text-2xl font-bold mb-6">Orders Administration</h1>
        <Button onClick={()=>  logout(false)}>Logout</Button>
      </div>

      <ResizablePanelGroup direction="horizontal" className="min-h-[600px]">
        <ResizablePanel defaultSize={isDetailOpen ? 60 : 100}>
          <div>
            <DataTable
              columns={isDetailOpen ? columnsCompressed : columns}
              data={data}
              onViewDetails={handleViewDetails}
            />
          </div>
        </ResizablePanel>

        {isDetailOpen && selectedOrderIndex !== null && (
          <>
            <ResizableHandle className="mx-5" withHandle />
            <ResizablePanel defaultSize={40}>
              <DetailsPanel enrichedOrders={data[selectedOrderIndex]} setIsDetailOpen={setIsDetailOpen}/>
            </ResizablePanel>
          </>
        )}
      </ResizablePanelGroup>
    </div>
  )
}

export default withAuthInfo(OrdersAdminPage)
