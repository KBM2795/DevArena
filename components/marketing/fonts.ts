import { Gabarito, Instrument_Sans } from "next/font/google"

import "./world.css"

const display = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin"],
})

const body = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
})

/** Put this on the outermost element of every public page. */
export const marketingClass = `marketing ${display.variable} ${body.variable}`

/** Only the two typefaces, for the rest of the app. */
export const fontVariables = `${display.variable} ${body.variable}`
