'use client'

import { useEffect, useState } from 'react'

export default function FeaturedBackground() {
  const [showVideo, setShowVideo] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const update = () => setShowVideo(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/toronto-skyline.jpg')" }}>
        {showVideo && (
          <video
            className="h-full w-full object-cover"
            autoPlay muted loop playsInline preload="metadata"
            onError={() => setShowVideo(false)}
          >
            <source src="/toronto-skyline.m4v" type="video/mp4" />
          </video>
        )}
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-[#171614]/80" />
    </>
  )
}
