// The site-wide social card: the landing hero above its "Fig. 01", the live card as a blueprint.
import React from 'react';
import { readFile } from 'fs/promises';
import { join } from 'path';
import { SHIFT } from '../blueprint/sheet';
import { linesOf, type Parts } from '../landing/fig01';
import { C, Eyebrow, Frame, HEADER_H, Hairline, MONO, OG_SIZE, RAIL_L, RAIL_R, SQUARE, Squares } from './og';
import { dog } from '../landing/data/dog';

const STAGE_Y = 300;

// The card, as large as on the landing. Its corner is a crossing: the rail is 11 squares to its left
const CARD = { x: (OG_SIZE.width - 576) / 2, y: STAGE_Y + 3 * SQUARE, width: 576, height: 192 };
const PAD = 16;
/** Its border and the padding */
const EDGE = 1 + PAD;
const TITLE_H = 30;
const [CHIP, ADOPT, MORE] = [{ width: 46, height: 22 }, { width: 68, height: 32 }, { width: 104, height: 32 }];
const GAP = 8;

// Where its parts are, for the lines that name them
const [end, bottom] = [CARD.x + CARD.width - EDGE, CARD.y + CARD.height - EDGE];
const PARTS: Parts = {
  card: CARD,
  img: { x: CARD.x + 1, y: CARD.y + 1, width: CARD.height - 2, height: CARD.height - 2 },
  chip: { ...CHIP, x: end - CHIP.width, y: CARD.y + EDGE + (TITLE_H - CHIP.height) / 2 },
  more: { ...MORE, x: end - MORE.width, y: bottom - MORE.height },
  adopt: { ...ADOPT, x: end - MORE.width - GAP - ADOPT.width, y: bottom - ADOPT.height },
};

// first two sentences of the landing card's text
const CARD_TEXT = dog.description.split('. ').slice(0, 2).join('. ') + '.';

function DogCard({ image }: { image: string }) {
  return (
    <div style={{
      position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.width, height: CARD.height, display: 'flex',
      background: C.white, border: `1px solid ${C.lead}`, borderRadius: 16, overflow: 'hidden',
    }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori draws plain img elements */}
      <img src={image} width={PARTS.img.width} height={PARTS.img.height} alt="" style={{ objectFit: 'cover' }}/>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: PAD, gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: TITLE_H }}>
          <div style={{ fontSize: 23, fontWeight: 600, letterSpacing: -0.25, color: C.ink }}>{dog.name}</div>
          <div style={{
            ...CHIP, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600,
            color: C.ink, background: C.soft, borderRadius: 6,
          }}>{dog.gender}</div>
        </div>
        <div style={{ display: 'flex', alignSelf: 'stretch', height: 1, borderTop: `1px solid ${C.line}` }}/>
        <div style={{ fontSize: 14, lineHeight: 1.6, color: C.ink }}>{CARD_TEXT}</div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: GAP, marginTop: 'auto' }}>
          <div style={{
            ...ADOPT, display: 'flex', alignItems: 'center', justifyContent: 'center',
            borderRadius: 8, background: C.text, color: C.white, fontSize: 15, fontWeight: 500,
          }}>Adopt</div>
          <div style={{
            ...MORE, display: 'flex', alignItems: 'center', justifyContent: 'center',
            borderRadius: 8, background: C.soft, color: C.ink, fontSize: 15, fontWeight: 500,
          }}>Learn more</div>
        </div>
      </div>
    </div>
  );
}

/** The lines and labels of the landing (`.bp-lines` and `.bp-label` in blueprint.css), over this card */
function Blueprint() {
  const lines = linesOf(PARTS, 5);
  return (
    <>
      <svg width={OG_SIZE.width} height={OG_SIZE.height} fill="none" stroke={C.lead} strokeWidth={1.25} style={{ position: 'absolute', left: 0, top: 0 }}>
        {lines.map(({ name, d, faint, halo, dot }) => (
          <g key={name}>
            {faint && <path d={faint} strokeWidth={1} strokeOpacity={0.45}/>}
            {halo && <path d={halo} stroke={C.white} strokeWidth={4}/>}
            <path d={d}/>
            {dot && <circle cx={dot[0]} cy={dot[1]} r={3.75} fill={C.white} stroke="none"/>}
            {dot && <circle cx={dot[0]} cy={dot[1]} r={2.5} fill={C.word} stroke="none"/>}
          </g>
        ))}
      </svg>
      {lines.map(({ name, word, says, x, y, stands }) => (
        <div key={name} style={{
          position: 'absolute', left: x, top: y, transform: SHIFT[stands], display: 'flex', gap: 6, padding: '2px 5px',
          background: C.white, fontSize: 15, lineHeight: 1.25, fontWeight: 500, color: C.word, whiteSpace: 'nowrap',
        }}>
          {word}
          <div style={{ fontFamily: MONO, fontWeight: 600, color: C.ink }}>{says}</div>
        </div>
      ))}
    </>
  );
}

export async function puppyDataUrl(): Promise<string> {
  const png = await readFile(join(process.cwd(), 'public', 'puppy.png'));
  return `data:image/png;base64,${png.toString('base64')}`;
}

export function HomeCard({ image }: { image: string }) {
  const [line1, line2] = ['Deliver clean UI', 'without complex code'];
  return (
    <Frame>
      <Squares left={RAIL_L + 1} top={STAGE_Y + 1} width={RAIL_R - RAIL_L - 1} height={OG_SIZE.height - STAGE_Y - 1}/>

      {/* headline */}
      <div style={{
        position: 'absolute', left: RAIL_L, top: HEADER_H, width: RAIL_R - RAIL_L, height: STAGE_Y - HEADER_H,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        fontSize: 70, fontWeight: 600, letterSpacing: -1.9, lineHeight: 1.02, color: C.ink,
      }}>
        <div>{line1}</div>
        <div>{line2}</div>
      </div>
      <Hairline y={STAGE_Y}/>

      <div style={{ position: 'absolute', left: RAIL_L + 40, top: STAGE_Y + 16, display: 'flex' }}>
        <Eyebrow size={13}>Fig. 01: live render</Eyebrow>
      </div>
      <DogCard image={image}/>
      <Blueprint/>
    </Frame>
  );
}
