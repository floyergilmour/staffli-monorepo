import { useState } from "react"
import { Button } from "@staffli/ui/components/button"
import About from "./pages/about/about.tsx"


function App() {
  const [count] = useState(0)
  const [data, setData] = useState("")

  const fetchData = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BASE_API_URL}/api/hello`)
      const result = await response.json()
      setData(JSON.stringify(result))
    } catch (error) {
      console.error("Error fetching data:", error)
    }
  }
  return (
    <>
      <Button onClick={() => fetchData()}>count is {count}</Button>
      <div>{data}</div>
      <About/>
    </>
  )
}

export default App
