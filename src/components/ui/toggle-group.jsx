"use client";

import * from "react";
import * from "@radix-ui/react-toggle-group@1.1.2";
import { type VariantProps } from "class-variance-authority@0.7.1";

import { cn } from "./utils";
import { toggleVariants } from "./toggle";

const ToggleGroupContext = React.createContext
>({
  size,
  variant,
});

function ToggleGroup({
  className,
  variant,
  size,
  children,
  ...props
}
  VariantProps) {
  return (
    
      
        {children}
      
    
  );
}

function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  ...props
}
  VariantProps) {
  const context = React.useContext(ToggleGroupContext);

  return (
    
      {children}
    
  );
}

export { ToggleGroup, ToggleGroupItem };
