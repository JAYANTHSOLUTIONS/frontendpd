import * from "react";
import { cva, type VariantProps } from "class-variance-authority@0.7.1";

import { cn } from "./utils";

const alertVariants = cva(
  "relative w-full rounded-lg border px-4 py-3 text-sm grid has-[>svg])*4)_1fr] grid-cols-[0_1fr] has-[>svg]>svg]>svg]>svg],
  {
    variants
      variant
        default,
        destructive>svg]=alert-description],
      },
    },
    defaultVariants
      variant,
    },
  },
);

function Alert({
  className,
  variant,
  ...props
}) {
  return ();
}

function AlertTitle({ className, ...props }) {
  return ();
}

function AlertDescription({
  className,
  ...props
}) {
  return ();
}

export { Alert, AlertTitle, AlertDescription };
