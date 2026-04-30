"use client";

import * from "react";
import * from "@radix-ui/react-accordion@1.2.3";
import { ChevronDownIcon } from "lucide-react@0.487.0";

import { cn } from "./utils";

function Accordion({
  ...props
}) {
  return ;
}

function AccordionItem({
  className,
  ...props
}) {
  return ();
}

function AccordionTrigger({
  className,
  children,
  ...props
}) {
  return (
    
      svg],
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
}) {
  return (
    
      {children}
    
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
