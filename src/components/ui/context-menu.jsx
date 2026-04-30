"use client";

import * from "react";
import * from "@radix-ui/react-context-menu@2.2.6";
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react@0.487.0";

import { cn } from "./utils";

function ContextMenu({
  ...props
}) {
  return ;
}

function ContextMenuTrigger({
  ...props
}) {
  return ();
}

function ContextMenuGroup({
  ...props
}) {
  return ();
}

function ContextMenuPortal({
  ...props
}) {
  return ();
}

function ContextMenuSub({
  ...props
}) {
  return ;
}

function ContextMenuRadioGroup({
  ...props
}) {
  return ();
}

function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}
  inset?
}) {
  return (
    
      {children}
      
    
  );
}

function ContextMenuSubContent({
  className,
  ...props
}) {
  return ();
}

function ContextMenuContent({
  className,
  ...props
}) {
  return ();
}

function ContextMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}
  inset?
  variant?
}) {
  return ();
}

function ContextMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}) {
  return (
    
      
        
          
        
      
      {children}
    
  );
}

function ContextMenuRadioItem({
  className,
  children,
  ...props
}) {
  return (
    
      
        
          
        
      
      {children}
    
  );
}

function ContextMenuLabel({
  className,
  inset,
  ...props
}
  inset?
}) {
  return ();
}

function ContextMenuSeparator({
  className,
  ...props
}) {
  return ();
}

function ContextMenuShortcut({
  className,
  ...props
}) {
  return ();
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
};
