"use client";

import * from "react";
import * from "@radix-ui/react-slider@1.2.3";

import { cn } from "./utils";

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}) {
  const _values = React.useMemo(
    () =>
      Array.isArray(value)
        ? value
        )
          ? defaultValue
          , max],
    [value, defaultValue, min, max],
  );

  return (
    
      
        
      
      {Array.from({ length, (_, index) => ())}
    
  );
}

export { Slider };
