import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { fairyProfiles } from '../src/scene/fairyProfiles';
import { faceGeometry, gownGeometry, skirtPoint } from '../src/scene/FairyResident';
import { ChibiFairy } from '../src/components/ChibiFairy';

describe('chibi fairy cast', () => {
  it('gives every fairy a distinct palette, hairstyle and crown', () => {
    const profiles = Object.values(fairyProfiles);
    for (const key of ['dress', 'hairStyle', 'wing', 'aura', 'style'] as const) expect(new Set(profiles.map(p => p[key])).size).toBe(profiles.length);
  });
  it('builds a closed petal skirt whose hem hangs in pointed tips', () => {
    for (let style = 0; style < 10; style++) {
      const gown = gownGeometry(style), p = gown.attributes.position;
      expect(p.count).toBeLessThan(1300);
      expect(Array.from(p.array).every(Number.isFinite)).toBe(true);
      const tip = skirtPoint(style, 1, 0, true)[1], between = skirtPoint(style, 1, Math.PI / (6 + style % 3), true)[1];
      expect(tip).toBeLessThan(between);
      gown.dispose();
    }
  });
  it('maps the painted face onto a curved front hemisphere', () => {
    const face = faceGeometry(), p = face.attributes.position;
    expect(new Set(Array.from({ length: p.count }, (_, i) => p.getZ(i).toFixed(4))).size).toBeGreaterThan(30);
    expect(Array.from(face.attributes.uv.array).every(v => v >= 0 && v <= 1)).toBe(true);
    face.dispose();
  });
  it('draws the same cast as flat vector art for the 2D world', () => {
    for (const id of Object.keys(fairyProfiles)) {
      const html = renderToStaticMarkup(<ChibiFairy id={id} className="lite-fairy" />);
      expect(html).toContain('lite-wings');
      expect(html).toContain(fairyProfiles[id as keyof typeof fairyProfiles].dress);
    }
  });
});
