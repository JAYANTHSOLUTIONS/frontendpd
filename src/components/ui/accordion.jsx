"use client";

import * from "react";
import * from "@radix-ui/react-accordion@1.2.3";
import { ChevronDownIcon } from "lucide-react@0.487.0";

import { cn } from "./utils";

function Accordion({
  ...props
}: React.ComponentProps) {
  return ;
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps) {
  return ();
}

function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps) {
  return (
    
      svg]:rotate-180",
          className,
        )}
        {...props}
      >
        {children}
        
      
    
  );
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps) {
  return (
    
      {children}
    
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
