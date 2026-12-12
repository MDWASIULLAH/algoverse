import { clsx } from "clsx";
import { forwardRef } from "react";

interface ScrollAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  vertical?: boolean;
  horizontal?: boolean;
}

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(
  ({ className, vertical = true, horizontal = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={clsx(
          "scrollbar-thin scrollbar-track-transparent scrollbar-thumb-border-primary/30",
          "hover:scrollbar-thumb-border-primary/50",
          vertical && "overflow-y-auto",
          horizontal && "overflow-x-auto",
          !vertical && !horizontal && "overflow-auto",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

ScrollArea.displayName = "ScrollArea";