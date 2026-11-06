"use client"

import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { cn } from "@/lib/utils"

function Drawer(props: DrawerPrimitive.Root.Props) {
  return <DrawerPrimitive.Root swipeDirection="right" {...props} />
}

function DrawerContent({ className, children, ...props }: DrawerPrimitive.Popup.Props) {
  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Backdrop className="fixed inset-0 z-50 bg-[#0B1530]/30 transition-opacity duration-300 ease-out-expo data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:duration-200" />
      <DrawerPrimitive.Viewport className="fixed inset-0 z-50 flex justify-end sm:p-3">
        <DrawerPrimitive.Popup
          data-slot="drawer-content"
          className={cn(
            "flex h-full w-full max-w-full flex-col overflow-hidden bg-popover text-popover-foreground shadow-[0_24px_48px_-16px_rgb(20_40_100/0.28)] ring-1 ring-foreground/[0.07] outline-none [transform:translateX(var(--drawer-swipe-movement-x,0px))] transition-transform duration-300 ease-out-expo data-ending-style:[transform:translateX(100%)] data-starting-style:[transform:translateX(100%)] data-ending-style:duration-200 data-ending-style:ease-in-quick data-swiping:transition-none sm:rounded-[28px]",
            className,
          )}
          {...props}
        >
          <DrawerPrimitive.Content className="flex min-h-0 flex-1 flex-col">{children}</DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPrimitive.Portal>
  )
}

const DrawerTitle = DrawerPrimitive.Title
const DrawerClose = DrawerPrimitive.Close

export { Drawer, DrawerClose, DrawerContent, DrawerTitle }
