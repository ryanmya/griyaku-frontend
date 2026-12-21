import { useSearchParams } from "react-router"
import { orderListQuerySchema, type OrderListQuery } from "../schemas"

export function useOrderListQuery() {
  const [searchParams, setSearchParams] = useSearchParams()

  const parse = orderListQuerySchema.safeParse(Object.fromEntries(searchParams))
  const query = parse.success ? parse.data : orderListQuerySchema.parse({}) //defaults all empty

  const setQuery = (patch: Partial<OrderListQuery>) =>
    setSearchParams(
      Object.fromEntries(
        Object.entries({ ...Object.fromEntries(searchParams), ...patch }).filter(
          ([, v]) => v !== undefined,
        ),
      ) as Record<string, string>,
    )
  return { query, setQuery }
}
