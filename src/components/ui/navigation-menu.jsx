import * from "react";
import * from "@radix-ui/react-navigation-menu@1.2.5";
import { cva } from "class-variance-authority@0.7.1";
import { ChevronDownIcon } from "lucide-react@0.487.0";

import { cn } from "./utils";

function NavigationMenu({
  className,
  children,
  viewport = true,
  ...props
}
  viewport?
}) {
  return (
    
      {children}
      {viewport && }
    
  );
}

function NavigationMenuList({
  className,
  ...props
}) {
  return ();
}

function NavigationMenuItem({
  className,
  ...props
}) {
  return ();
}

const navigationMenuTriggerStyle = cva(
  "group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium hover=open]=open]=open]=open],box-shadow] focus-visible,
);

function NavigationMenuTrigger({
  className,
  children,
  ...props
}) {
  return (
    
      {children}{" "}
      
    
  );
}

function NavigationMenuContent({
  className,
  ...props
}) {
  return ();
}

function NavigationMenuViewport({
  className,
  ...props
}) {
  return ();
}

function NavigationMenuLink({
  className,
  ...props
}) {
  return ();
}

function NavigationMenuIndicator({
  className,
  ...props
}) {
  return ();
}

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
  navigationMenuTriggerStyle,
};
