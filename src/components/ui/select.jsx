"use client";

import * from "react";
import * from "@radix-ui/react-select@2.1.6";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from "lucide-react@0.487.0";

import { cn } from "./utils";

function Select({
  ...props
}) {
  return ;
}

function SelectGroup({
  ...props
}) {
  return ;
}

function SelectValue({
  ...props
}) {
  return ;
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}
  size?
}) {
  return (
    
      {children}
      
        
      
    
  );
}

function SelectContent({
  className,
  children,
  position = "popper",
  ...props
}) {
  return (
    
      
        
        
          {children}
        
        
      
    
  );
}

function SelectLabel({
  className,
  ...props
}) {
  return ();
}

function SelectItem({
  className,
  children,
  ...props
}) {
  return (
    
      
        
          
        
      
      {children}
    
  );
}

function SelectSeparator({
  className,
  ...props
}) {
  return ();
}

function SelectScrollUpButton({
  className,
  ...props
}) {
  return ();
}

function SelectScrollDownButton({
  className,
  ...props
}) {
  return ();
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
