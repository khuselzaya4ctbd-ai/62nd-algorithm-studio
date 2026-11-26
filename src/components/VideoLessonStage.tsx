import {useEffect, useRef, useState} from 'react';
import {Film, Scissors, Play, Pause} from 'lucide-react';
import type {VideoCue, VideoSegmentMeta} from '../types/algorithm';

interface VideoLessonStageProps {
  meta: VideoSegmentMeta;
  speed: number;
  loop: boolean;
  onSyncCue: (cue: VideoCue) => void;
  onPlayingChange?: (playing: boolean) => void;
  externalPlaySignal?: {action: 'play' | 'pause' | 'restart'; seq: number};
}

function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export function VideoLessonStage({
  meta,
  speed,
  loop,
  onSyncCue,
  onPlayingChange,
  externalPlaySignal,
}: VideoLessonStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [showFullVideo, setShowFullVideo] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const lastCueIdxRef = useRef<number>(-1);

  const activeSrc = showFullVideo ? meta.fullVideoUrl : meta.clipUrl;

  // Reset state when switching lesson or full/clip mode
  useEffect(() => {
    setCurrentTime(0);
    setIsVideoPlaying(false);
    lastCueIdxRef.current = 0;
    onSyncCue(meta.cues[0]);
  }, [meta.lesson, showFullVideo]);

  // Sync playback rate and loop attribute
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = speed;
    v.loop = loop;
  }, [speed, loop, activeSrc]);

  // Respond to external play/pause/restart commands from Top Bar or Control Deck
  useEffect(() => {
    if (!externalPlaySignal || externalPlaySignal.seq === 0) return;
    const v = videoRef.current;
    if (!v) return;

    if (externalPlaySignal.action === 'play') {
      v.play().catch(() => {});
    } else if (externalPlaySignal.action === 'pause') {
      v.pause();
    } else if (externalPlaySignal.action === 'restart') {
      v.currentTime = 0;
      v.play().catch(() => {});
    }
  }, [externalPlaySignal]);

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    const t = v.currentTime;
    setCurrentTime(t);

    if (!showFullVideo) {
      let matchedIdx = 0;
      for (let i = 0; i < meta.cues.length; i++) {
        if (t >= meta.cues[i].timeSec) {
          matchedIdx = i;
        }
      }
      if (matchedIdx !== lastCueIdxRef.current) {
        lastCueIdxRef.current = matchedIdx;
        onSyncCue(meta.cues[matchedIdx]);
      }
    }
  };

  const handleSeekToCue = (cue: VideoCue, idx: number) => {
    const v = videoRef.current;
    if (!v) return;
    if (showFullVideo) {
      setShowFullVideo(false);
      // Seek after source switches
      window.setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.currentTime = cue.timeSec;
          videoRef.current.play().catch(() => {});
        }
      }, 80);
    } else {
      v.currentTime = cue.timeSec;
      v.play().catch(() => {});
    }
    lastCueIdxRef.current = idx;
    onSyncCue(cue);
  };

  const activeCueIndex = (() => {
    if (showFullVideo) return -1;
    let idx = 0;
    for (let i = 0; i < meta.cues.length; i++) {
      if (currentTime >= meta.cues[i].timeSec) idx = i;
    }
    return idx;
  })();

  const activeCue = activeCueIndex >= 0 ? meta.cues[activeCueIndex] : meta.cues[0];

  return (
    <div className="flex flex-col gap-3">
      {/* Main Video Container */}
      <div className="relative w-full aspect-[16/9] overflow-hidden rounded-xl border border-slate-200 bg-slate-950 shadow-sm">
        <video
          ref={videoRef}
          key={activeSrc}
          src={activeSrc}
          poster={meta.posterUrl}
          controls
          playsInline
          preload="metadata"
          onTimeUpdate={handleTimeUpdate}
          onPlay={() => {
            setIsVideoPlaying(true);
            onPlayingChange?.(true);
          }}
          onPause={() => {
            setIsVideoPlaying(false);
            onPlayingChange?.(false);
          }}
          onEnded={() => {
            setIsVideoPlaying(false);
            onPlayingChange?.(false);
          }}
          className="w-full h-full object-contain bg-slate-950"
        />
      </div>

      {/* Metadata & Clip vs Full Video Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Scissors className="w-3.5 h-3.5 text-sky-600 shrink-0" />
          <span className="font-medium text-slate-800">{meta.title}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {showFullVideo ? '00:00 – 00:29' : meta.sourceRangeLabel}
          </span>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg">
          <button
            type="button"
            onClick={() => setShowFullVideo(false)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              !showFullVideo
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Scissors className="w-3 h-3 text-sky-600" />
            Тасдсан хэсэг ({meta.durationLabel})
          </button>
          <button
            type="button"
            onClick={() => setShowFullVideo(true)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              showFullVideo
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Film className="w-3 h-3 text-sky-600" />
            Бүтэн бичлэг (0:29)
          </button>
        </div>
      </div>

      {/* Interactive Chapter Cue Points Synced with Flowchart */}
      <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const v = videoRef.current;
                if (!v) return;
                if (v.paused) v.play().catch(() => {});
                else v.pause();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              {isVideoPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  Зогсоох
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Бичлэг тоглуулах
                </>
              )}
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {formatSeconds(currentTime)}
            </span>
          </div>
          <span className="text-xs text-slate-500">
            Хэсгийг дарж бичлэг рүү шууд шилжинэ үү
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {meta.cues.map((cue, idx) => {
            const isActive = activeCueIndex === idx;
            return (
              <button
                key={`${meta.lesson}-cue-${idx}`}
                type="button"
                onClick={() => handleSeekToCue(cue, idx)}
                className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer flex items-start gap-2.5 ${
                  isActive
                    ? 'bg-sky-50 border-sky-300 text-slate-900'
                    : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100/80'
                }`}
              >
                <span
                  className={`font-mono text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded shrink-0 mt-0.5 ${
                    isActive
                      ? 'bg-sky-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {formatSeconds(cue.timeSec)}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{cue.label}</div>
                  <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                    {cue.caption}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Subtitle / Caption Strip */}
        {!showFullVideo && activeCue && (
          <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">{activeCue.label}:</span>{' '}
            {activeCue.caption}
          </div>
        )}
      </div>
    </div>
  );
}
