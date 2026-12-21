import type { RouteObject } from "react-router"
import TransactionLayout from "./components/transaction-layout"
import { paths } from "@/lib/paths"

export const transactionRoutes: RouteObject[] = [
  {
    Component: TransactionLayout,
    handle: { hideMobileNav: true, hideMobileFooter: true },
    children: [
      {
        handle: { title: "Checkout" },
        path: paths.checkout,
        lazy: async () => ({ Component: (await import("./pages/checkout-page")).default }),
      },
      {
        handle: { title: "Orders Details" },
        path: paths.orderDetail,
        lazy: async () => ({ Component: (await import("./pages/order-detail-page")).default }),
      },
      {
        handle: { title: "Orders" },
        path: paths.orders,
        lazy: async () => ({ Component: (await import("./pages/order-list-page")).default }),
      },
    ],
  },
]
