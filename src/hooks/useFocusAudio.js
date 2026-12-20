import { useEffect, useRef } from 'react';
import { createFocusPlayer } from '../audio/player.js';

// Reuses one hidden Audio element for Focus Audio playback.
export function useFocusAudio({ track, playing, volume, muted, onEnded }) {
  const playerRef = useRef(null);
  const endedRef = useRef(onEnded);
  endedRef.current = onEnded;

  const getPlayer = () => {
    if (!playerRef.current) {
      playerRef.current = createFocusPlayer({ onEnded: () => endedRef.current?.() });
    }
    return playerRef.current;
  };

  useEffect(
    () => () => {
      playerRef.current?.dispose();
      playerRef.current = null;
    },
    []
  );

  useEffect(() => {
    getPlayer().setTrack(track);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track?.id]);

  useEffect(() => {
    getPlayer().setPlaying(Boolean(playing && track));
  }, [playing, track?.id]);

  useEffect(() => {
    getPlayer().setVolume(volume);
  }, [volume]);

  useEffect(() => {
    getPlayer().setMuted(muted);
  }, [muted]);
}
