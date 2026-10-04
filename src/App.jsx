import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <h1>Projekcik</h1>
      <button onClick={() => setCount(count + 1)}>
        Kliknięto {count} razy
      </button>
    </>
  )
}

export default App