import { PanelGroup, Panel, PanelResizeHandle } from "react-resizable-panels";
import { clsx } from "clsx";
import { useUIStore } from "@stores/uiStore";

interface ResizablePanelGroupProps {
  direction: "horizontal" | "vertical";
  children: React.ReactNode;
  className?: string;
  onResize?: (sizes: number[]) => void;
  storageKey?: string;
}

export function ResizablePanelGroup({ direction, children, className, onResize, storageKey }: ResizablePanelGroupProps) {
  const { sidebarWidths, bottomPanelHeight, setLeftSidebarWidth, setRightSidebarWidth, setBottomPanelHeight } = useUIStore();

  const handleResize = useCallback((sizes: number[]) => {
    if (direction === "horizontal") {
      const totalWidth = window.innerWidth;
      const leftWidth = (sizes[0] / 100) * totalWidth;
      const rightWidth = (sizes[1] / 100) * totalWidth;
      setLeftSidebarWidth(leftWidth);
      setRightSidebarWidth(rightWidth);
    } else {
      const totalHeight = window.innerHeight;
      const bottomHeight = (sizes[1] / 100) * totalHeight;
      setBottomPanelHeight(bottomHeight);
    }
    onResize?.(sizes);
  }, [direction, setLeftSidebarWidth, setRightSidebarWidth, setBottomPanelHeight, onResize]);

  useEffect(() => {
    if (storageKey) {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          const sizes = JSON.parse(saved);
          // Apply saved sizes
        } catch {
          // Ignore invalid saved data
        }
      }
    }
  }, [storageKey]);

  useEffect(() => {
    const handleResize = () => {
      if (storageKey) {
        // Save current sizes
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [storageKey]);

  return (
    <PanelGroup
      direction={direction}
      className={clsx("resizable-panel-group", className)}
      onLayoutChange={handleResize}
    >
      {children}
    </PanelGroup>
  );
}

import { useCallback, useEffect } from "react";