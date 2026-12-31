import { Inter, Space_Grotesk } from "next/font/google";

const body = Inter({ subsets: ["latin"] });
const heading = Space_Grotesk({ subsets: ["latin"], variable: "--font-heading" });

export const fontClasses = `${body.className} ${heading.variable}`;
