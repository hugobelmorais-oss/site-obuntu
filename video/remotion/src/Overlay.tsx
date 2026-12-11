import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence, spring, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {createTikTokStyleCaptions} from '@remotion/captions';
import type {Caption, TikTokPage} from '@remotion/captions';

// Identidade OBUNTU (mesmas variáveis do styles.css do site)
const BLUE_900 = '#0a1f44';
const BLUE_500 = '#2563eb';
const BLUE_300 = '#60a5fa';
const FONT = 'Inter, "DejaVu Sans", sans-serif';

type Chip = {startMs: number; endMs: number; text: string};
type Props = {captions: Caption[]; chips: Chip[]};

const CaptionPage: React.FC<{page: TikTokPage}> = ({page}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const nowMs = (frame / fps) * 1000 + page.startMs;
  const enter = spring({frame, fps, config: {damping: 14, stiffness: 180}, durationInFrames: 10});
  const scale = interpolate(enter, [0, 1], [0.9, 1]);
  const lift = interpolate(enter, [0, 1], [26, 0]);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center'}}>
      <div
        style={{
          marginBottom: 330,
          maxWidth: 940,
          textAlign: 'center',
          transform: `translateY(${lift}px) scale(${scale})`,
          opacity: enter,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 66,
          lineHeight: 1.18,
          textTransform: 'uppercase',
          letterSpacing: '0.01em',
          whiteSpace: 'pre-wrap',
        }}
      >
        {page.tokens.map((t) => {
          const active = t.fromMs <= nowMs && t.toMs > nowMs;
          const past = t.toMs <= nowMs;
          return (
            <span
              key={t.fromMs}
              style={{
                display: 'inline-block',
                color: '#fff',
                opacity: active || past ? 1 : 0.55,
                background: active ? BLUE_500 : 'transparent',
                padding: '0 14px',
                margin: '2px 0',
                borderRadius: 16,
                transform: `scale(${active ? 1.08 : 1})`,
                textShadow: active ? 'none' : `0 4px 18px ${BLUE_900}, 0 0 4px ${BLUE_900}`,
                boxShadow: active ? `0 8px 26px rgba(37,99,235,.55)` : 'none',
              }}
            >
              {t.text.trim()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const ChipTag: React.FC<{text: string; durationInFrames: number}> = ({text, durationInFrames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inn = spring({frame, fps, config: {damping: 16, stiffness: 140}});
  const out = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const x = interpolate(inn, [0, 1], [-420, 0]);
  return (
    <div
      style={{
        position: 'absolute',
        top: 275,
        left: 48,
        transform: `translateX(${x}px)`,
        opacity: out,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '16px 34px 16px 18px',
        borderRadius: 18,
        background: `linear-gradient(90deg, ${BLUE_900}ee, #1a3c7add)`,
        borderLeft: `8px solid ${BLUE_300}`,
        boxShadow: '0 10px 30px rgba(0,0,0,.35)',
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 38,
        letterSpacing: '0.08em',
        color: '#fff',
        textTransform: 'uppercase',
      }}
    >
      <span style={{width: 14, height: 14, borderRadius: 7, background: BLUE_300}} />
      {text}
    </div>
  );
};

export const Overlay: React.FC<Props> = ({captions, chips}) => {
  const {fps} = useVideoConfig();
  const {pages} = useMemo(
    () => createTikTokStyleCaptions({captions, combineTokensWithinMilliseconds: 900}),
    [captions],
  );
  return (
    <AbsoluteFill>
      {chips.map((c) => {
        const from = Math.round((c.startMs / 1000) * fps);
        const dur = Math.max(1, Math.round(((c.endMs - c.startMs) / 1000) * fps));
        return (
          <Sequence key={c.startMs} from={from} durationInFrames={dur} layout="none">
            <ChipTag text={c.text} durationInFrames={dur} />
          </Sequence>
        );
      })}
      {pages.map((page, i) => {
        const next = pages[i + 1];
        const endMs = Math.min(page.startMs + page.durationMs, next ? next.startMs : Infinity);
        const from = Math.floor((page.startMs / 1000) * fps);
        const dur = Math.max(1, Math.ceil(((endMs - page.startMs) / 1000) * fps));
        return (
          <Sequence key={page.startMs} from={from} durationInFrames={dur} layout="none">
            <CaptionPage page={page} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
