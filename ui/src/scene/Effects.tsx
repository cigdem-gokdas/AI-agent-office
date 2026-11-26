import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import type { WorldQuality } from './quality';
// Post-processing is quality gated: high = bloom + vignette + ACES, balanced = vignette + ACES, low = none.
// EffectComposer renders from the normal r3f frame loop, so it works with frameloop="demand" and RenderCadence.
// It switches the renderer to NoToneMapping, hence the explicit ToneMapping pass to keep the same filmic look.
export function Effects({ quality }: { quality: WorldQuality }) {
  if (quality === 'low') return null;
  if (quality === 'high') return <EffectComposer multisampling={4} enableNormalPass={false} depthBuffer>
    <Bloom mipmapBlur luminanceThreshold={1.05} luminanceSmoothing={.12} intensity={.55} radius={.6} />
    <Vignette offset={.32} darkness={.5} eskil={false} />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
  </EffectComposer>;
  return <EffectComposer multisampling={2} enableNormalPass={false} depthBuffer>
    <Vignette offset={.32} darkness={.5} eskil={false} />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
  </EffectComposer>;
}
