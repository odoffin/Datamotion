import { Aleo, Courier_Prime, Homemade_Apple, Rokkitt, Special_Elite } from "next/font/google";

// The one place to swap faces. next/font downloads them at build time and
// serves them from our own origin, so nothing loads from Google at runtime.
// Each exposes a CSS variable that globals.css maps onto font-head, font-read,
// font-code, font-stamp and font-hand.
const rokkitt = Rokkitt({ variable: "--font-rokkitt", subsets: ["latin", "latin-ext"], weight: ["700"] });

const aleo = Aleo({ variable: "--font-aleo", subsets: ["latin", "latin-ext"], weight: ["400", "600"] });

const courierPrime = Courier_Prime({ variable: "--font-courier-prime", subsets: ["latin", "latin-ext"], weight: ["400", "700"] });

/** The SOLVED and CHECK stamps, nothing else. */
const specialElite = Special_Elite({ variable: "--font-special-elite", subsets: ["latin"], weight: "400" });

/** The red-pen note under a circled word, nothing else. */
const homemadeApple = Homemade_Apple({ variable: "--font-homemade-apple", subsets: ["latin"], weight: "400" });

export const fontVariables = [rokkitt, aleo, courierPrime, specialElite, homemadeApple].map((f) => f.variable).join(" ");
