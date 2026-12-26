/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    $id?: ((prefix: string) => string) | undefined
  }
}

declare namespace astroHTML.JSX {
  interface HTMLAttributes {
    focusgroup?: string
  }

  interface AnchorHTMLAttributes {
    interestfor?: string
  }

  interface ButtonHTMLAttributes {
    interestfor?: string
  }
}
