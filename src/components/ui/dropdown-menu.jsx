"use client";

import * from "react";
import * from "@radix-ui/react-dropdown-menu@2.1.6";
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react@0.487.0";

import { cn } from "./utils";

function DropdownMenu({
  ...props
}: React.ComponentProps) {
  return ;
}

function DropdownMenuPortal({
  ...props
}: React.ComponentProps) {
  return ();
}

function DropdownMenuTrigger({
  ...props
}: React.ComponentProps) {
  return ();
}

function DropdownMenuContent({
  className,
  sideOffset = 4,
  ...props
}: React.ComponentProps) {
  return ();
}

function DropdownMenuGroup({
  ...props
}: React.ComponentProps) {
  return ();
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps & {
  inset?: boolean;
  variant?: "default" | "destructive";
}) {
  return ();
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: React.ComponentProps) {
  return (
    
      
        
          
        
      
      {children}
    
  );
}

function DropdownMenuRadioGroup({
  ...props
}: React.ComponentProps) {
  return ();
}

function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps) {
  return (
    
      
        
          
        
      
      {children}
    
  );
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps & {
  inset?: boolean;
}) {
  return ();
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps) {
  return ();
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps) {
  return ();
}

function DropdownMenuSub({
  ...props
}: React.ComponentProps) {
  return ;
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps & {
  inset?: boolean;
}) {
  return (
    
      {children}
      
    
  );
}

function DropdownMenuSubContent({
  className,
  ...props
}: React.ComponentProps) {
  return ();
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
};
