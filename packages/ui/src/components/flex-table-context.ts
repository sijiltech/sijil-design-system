"use client"

import { createContext } from "react"

/** True while rendering inside a `FlexTable` header, which supplies its own sort button. */
export const FlexTableHeaderContext = createContext(false)
