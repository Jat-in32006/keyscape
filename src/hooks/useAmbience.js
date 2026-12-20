import { useEffect, useRef } from 'react';
import { createAmbience } from '../audio/ambience.js';
import { getEnvironmentSamples } from '../audio/library.js';

// Starts the environment audio engine after the first user gesture, then
// rebuilds the mix when the workspace, weather, theme or mute state changes.
// Volume changes are applied smoothly without rebuilding the layers.
export function useAmbience({ enabled, workspace, weather, theme, volume = 0.7 }) {
  const engineRef = useRef(null);
  const sceneRef = useRef(null);
  sceneRef.current = {
    enabled: Boolean(enabled),
    base: workspace?.ambience?.base || 'room',
    feature: workspace?.ambience?.feature || null,
    weather,
    samples: getEnvironmentSamples(workspace?.id, weather, theme),
    volume,
  };

  useEffect(() => {
    const engine = createAmbience();
    engineRef.current = engine;
    engine.setScene(sceneRef.current);
    const wake = () => {
      engine.setScene(sceneRef.current);
      engine.ensureStarted();
    };
    window.addEventListener('pointerdown', wake, { passive: true });
    window.addEventListener('keydown', wake);
    return () => {
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setScene(sceneRef.current);
  }, [enabled, workspace?.id, weather, theme]);

  useEffect(() => {
    engineRef.current?.setVolume(volume);
  }, [volume]);
}
