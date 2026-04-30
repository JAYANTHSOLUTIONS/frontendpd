import * from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from "lucide-react@0.487.0";

import { cn } from "./utils";
import { Button, buttonVariants } from "./button";

function Pagination({ className, ...props }) {
  return ();
}

function PaginationContent({
  className,
  ...props
}) {
  return ();
}

function PaginationItem({ ...props }) {
  return ;
}
 & Pick, "size"> &
  React.ComponentProps;

function PaginationLink({
  className,
  isActive,
  size = "icon",
  ...props
}) {
  return ();
}

function PaginationPrevious({
  className,
  ...props
}) {
  return (
    
      
      Previous
    
  );
}

function PaginationNext({
  className,
  ...props
}) {
  return (
    
      Next
      
    
  );
}

function PaginationEllipsis({
  className,
  ...props
}) {
  return (
    
      
      More pages
    
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
};
