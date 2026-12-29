'use client'

import { useEffect, useRef, useState } from 'react'

export default function FeaturedBackground() {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [inView, setInView] = useState(false)
  const [activated, setActivated] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const element = containerRef.current
    if (!element) return
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting)
      if (entry.isIntersecting) setActivated(true)
    }, { threshold: 0.01 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const update = () => {
      if (inView && !document.hidden) void video.play().catch(() => {})
      else video.pause()
    }
    update()
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [activated, failed, inView])

  return (
    <>
      <div ref={containerRef} aria-hidden="true" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/toronto-skyline.jpg')" }}>
        {activated && !failed && (
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            muted loop playsInline preload="metadata"
            onError={() => setFailed(true)}
          >
            <source src="/toronto-skyline.m4v?v=2" type="video/mp4" />
          </video>
        )}
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-[#171614]/80" />
    </>
  )
}
