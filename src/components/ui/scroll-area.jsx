"use client";

import * from "react";
import * from "@radix-ui/react-scroll-area@1.2.3";

import { cn } from "./utils";

function ScrollArea({
  className,
  children,
  ...props
}) {
  return (
    
      
        {children}
      
      
      
    
  );
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}) {
  return ();
}

export { ScrollArea, ScrollBar };
