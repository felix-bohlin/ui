import { useState } from "react"

export default function App() {
  const [style, setStyle] = useState({ "--size": "40px" })
  return (
    <>
      <span id="target" style={style}>
        Target
      </span>
      <button
        onClick={() => {
          setStyle(undefined)
          setTimeout(() => {
            console.log(
              document.getElementById("target").outerHTML,
              "(expected no style attribute)",
            )
          })
        }}
      >
        Unset the style
      </button>
    </>
  )
}
