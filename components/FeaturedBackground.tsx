'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'

export default function FeaturedBackground() {
  const t = useTranslations('home.featured.wrapped')
  const videoRef = useRef<HTMLVideoElement>(null)
  const [showVideo, setShowVideo] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const update = () => setShowVideo(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  function toggleVideo() {
    if (!showVideo) {
      setShowVideo(true)
      return
    }
    const video = videoRef.current
    if (!video) return
    if (video.paused) void video.play().catch(() => setPlaying(false))
    else video.pause()
  }

  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/toronto-skyline.jpg')" }}>
        {showVideo && (
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            autoPlay muted loop playsInline preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onError={() => setShowVideo(false)}
          >
            <source src="/toronto-skyline.m4v" type="video/mp4" />
          </video>
        )}
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-[#171614]/80" />
      <button type="button" onClick={toggleVideo} className="absolute bottom-4 right-4 z-10 rounded-full border border-white/25 bg-black/70 px-3 py-2 text-xs text-white hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
        {playing ? t('pauseVideo') : t('playVideo')}
      </button>
    </>
  )
}
