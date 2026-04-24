"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { ChevronDown } from "lucide-react"

interface AccordionItemProps {
  value: string
  children: React.ReactNode
  className?: string
}

function AccordionItem({ children, className }: AccordionItemProps) {
  const [isOpen, setIsOpen] = React.useState(false)
  return (
    <div className={cn("border-b border-border", className)}>
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<{ isOpen?: boolean; toggle?: () => void }>, { isOpen, toggle: () => setIsOpen(!isOpen) })
        }
        return child
      })}
    </div>
  )
}

function AccordionTrigger({ children, className, isOpen, toggle }: { children: React.ReactNode; className?: string; isOpen?: boolean; toggle?: () => void }) {
  return (
    <button
      onClick={toggle}
      className={cn("flex flex-1 w-full items-center justify-between py-4 text-sm font-medium transition-all hover:text-primary cursor-pointer", className)}
    >
      {children}
      <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200", isOpen && "rotate-180")} />
    </button>
  )
}

function AccordionContent({ children, className, isOpen }: { children: React.ReactNode; className?: string; isOpen?: boolean }) {
  if (!isOpen) return null
  return (
    <div className={cn("pb-4 pt-0 text-sm animate-fade-in", className)}>
      {children}
    </div>
  )
}

function Accordion({ children, className }: { children: React.ReactNode; type?: string; className?: string; collapsible?: boolean; defaultValue?: string }) {
  return <div className={cn("w-full", className)}>{children}</div>
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
