"use client";

import * from "react";
import * from "@radix-ui/react-tooltip@1.1.8";

import { cn } from "./utils";

function TooltipProvider({
  delayDuration = 0,
  ...props
}: React.ComponentProps) {
  return ();
}

function Tooltip({
  ...props
}: React.ComponentProps) {
  return ();
}

function TooltipTrigger({
  ...props
}: React.ComponentProps) {
  return ;
}

function TooltipContent({
  className,
  sideOffset = 0,
  children,
  ...props
}: React.ComponentProps) {
  return (
    
      
        {children}
        
      
    
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
