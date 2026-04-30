import * from "react";
import { Slot } from "@radix-ui/react-slot@1.1.2";
import { cva, type VariantProps } from "class-variance-authority@0.7.1";

import { cn } from "./utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]>svg],box-shadow] overflow-hidden",
  {
    variants
      variant
        default,
        secondary,
        destructive,
        outline,
      },
    },
    defaultVariants
      variant,
    },
  },
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}
  VariantProps & { asChild?) {
  const Comp = asChild ? Slot 

  return ();
}

export { Badge, badgeVariants };
