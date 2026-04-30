import * from "react";
import { Slot } from "@radix-ui/react-slot@1.1.2";
import { cva, type VariantProps } from "class-variance-authority@0.7.1";

import { cn } from "./utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled='size-'])],
  {
    variants
      variant
        default,
        destructive,
        outline,
        secondary,
        ghost,
        link,
      },
      size
        default>svg],
        sm>svg],
        lg>svg],
        icon,
      },
    },
    defaultVariants
      variant,
      size,
    },
  },
);

const Button = React.forwardRef &
    VariantProps & {
      asChild?
    }
>(function Button(
  { className, variant, size, asChild = false, ...props },
  ref,
) {
  const Comp = asChild ? Slot 

  return ();
});

Button.displayName = "Button";

export { Button, buttonVariants };
