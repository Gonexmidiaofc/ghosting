"use client"

import { useEffect, useRef, useState } from "react"

interface Node {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  opacity: number
  pulsePhase: number
}

function shouldUseLightweightMode() {
  if (typeof window === "undefined") return true
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const isNarrow = window.matchMedia("(max-width: 767px)").matches
  const saveData =
    "connection" in navigator &&
    Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)
  return reducedMotion || isNarrow || saveData
}

export function NetworkBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const nodesRef = useRef<Node[]>([])
  const [lightweight, setLightweight] = useState(true)

  useEffect(() => {
    const updateMode = () => setLightweight(shouldUseLightweightMode())
    updateMode()

    const narrowQuery = window.matchMedia("(max-width: 767px)")
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    narrowQuery.addEventListener("change", updateMode)
    motionQuery.addEventListener("change", updateMode)
    return () => {
      narrowQuery.removeEventListener("change", updateMode)
      motionQuery.removeEventListener("change", updateMode)
    }
  }, [])

  useEffect(() => {
    if (lightweight) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d", { alpha: true })
    if (!ctx) return

    let running = true
    let lastFrame = 0
    const targetFps = 30
    const frameInterval = 1000 / targetFps

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const width = window.innerWidth
      const height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const nodeCount = Math.min(36, Math.floor((width * height) / 28000))
      nodesRef.current = Array.from({ length: nodeCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 1.5 + 1,
        opacity: Math.random() * 0.45 + 0.25,
        pulsePhase: Math.random() * Math.PI * 2,
      }))
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas, { passive: true })

    const connectionDistance = 140
    const goldColor = { r: 200, g: 169, b: 107 }

    const animate = (timestamp: number) => {
      if (!running) return
      animationRef.current = requestAnimationFrame(animate)

      if (document.visibilityState === "hidden") return
      if (timestamp - lastFrame < frameInterval) return
      lastFrame = timestamp

      const width = window.innerWidth
      const height = window.innerHeight
      ctx.clearRect(0, 0, width, height)

      const nodes = nodesRef.current
      const time = timestamp / 1000

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i]
        node.x += node.vx
        node.y += node.vy

        if (node.x < 0 || node.x > width) node.vx *= -1
        if (node.y < 0 || node.y > height) node.vy *= -1
        node.x = Math.max(0, Math.min(width, node.x))
        node.y = Math.max(0, Math.min(height, node.y))

        const pulse = Math.sin(time * 1.5 + node.pulsePhase) * 0.25 + 0.75
        const currentOpacity = node.opacity * pulse

        ctx.beginPath()
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${goldColor.r}, ${goldColor.g}, ${goldColor.b}, ${currentOpacity})`
        ctx.fill()
      }

      ctx.lineCap = "round"
      ctx.lineWidth = 1
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x
          const dy = nodes[i].y - nodes[j].y
          const distance = Math.sqrt(dx * dx + dy * dy)
          if (distance >= connectionDistance) continue

          const opacity = (1 - distance / connectionDistance) * 0.28
          ctx.beginPath()
          ctx.moveTo(nodes[i].x, nodes[i].y)
          ctx.lineTo(nodes[j].x, nodes[j].y)
          ctx.strokeStyle = `rgba(${goldColor.r}, ${goldColor.g}, ${goldColor.b}, ${opacity})`
          ctx.stroke()
        }
      }
    }

    animationRef.current = requestAnimationFrame(animate)

    const onVisibility = () => {
      if (document.visibilityState === "visible" && running) {
        lastFrame = 0
        animationRef.current = requestAnimationFrame(animate)
      }
    }
    document.addEventListener("visibilitychange", onVisibility)

    return () => {
      running = false
      window.removeEventListener("resize", resizeCanvas)
      document.removeEventListener("visibilitychange", onVisibility)
      cancelAnimationFrame(animationRef.current)
    }
  }, [lightweight])

  if (lightweight) {
    return (
      <div
        className="fixed inset-0 pointer-events-none z-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse at 20% 20%, rgba(200,169,107,0.08), transparent 45%), radial-gradient(ellipse at 80% 70%, rgba(200,169,107,0.05), transparent 40%), #050505",
        }}
      />
    )
  }

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.55 }}
      aria-hidden="true"
    />
  )
}
