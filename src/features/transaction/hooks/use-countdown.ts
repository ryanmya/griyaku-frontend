import { useEffect, useState } from "react"

export function useCountdown(target: Date | undefined) {
  const [now, setNow] = useState<number>(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => {
      setNow(Date.now())
    }, 1000)
    return () => clearInterval(id)
  }, [])
  const msLeft = Math.max(target ? target.getTime() - now : 0, 0)
  return { msLeft, isExpired: msLeft === 0 }
}
