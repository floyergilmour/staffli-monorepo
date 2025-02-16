import { Button } from "@staffli/ui/components/button"
import { useState } from "react"

import reactLogo from "./assets/react.svg"
import "./app.css"

import viteLogo from "/vite.svg"

function App() {
  const [count, setCount] = useState(0)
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
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <Button onClick={() => fetchData()}>count is {count}</Button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
      <span>{`Vite mode: ${import.meta.env.MODE}`}</span>
      <span>{`VITE_BASE_API_URL: ${import.meta.env.VITE_BASE_API_URL}`}</span>
      {data}
    </>
  )
}

export default App
