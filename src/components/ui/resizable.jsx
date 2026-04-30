"use client";

import * from "react";
import { GripVerticalIcon } from "lucide-react@0.487.0";
import * from "react-resizable-panels@2.1.7";

import { cn } from "./utils";

function ResizablePanelGroup({
  className,
  ...props
}: React.ComponentProps) {
  return ();
}

function ResizablePanel({
  ...props
}: React.ComponentProps) {
  return ;
}

function ResizableHandle({
  withHandle,
  className,
  ...props
}: React.ComponentProps & {
  withHandle?: boolean;
}) {
  return (
    div]:rotate-90",
        className,
      )}
      {...props}
    >
      {withHandle && ()}
    
  );
}

export { ResizablePanelGroup, ResizablePanel, ResizableHandle };
