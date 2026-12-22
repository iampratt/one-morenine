import { ImageResponse } from 'next/og';
import { lessonMeta } from '../../../src/lib/course.js';
import { lessons, plain } from '../../../src/server/pages.js';

// The picture that LinkedIn, WhatsApp and others show for a lesson link.
export const dynamic = 'force-static';
export const revalidate = 86400;
export const generateStaticParams = () => [];

const tones = { blue: '#a9c5e8', green: '#a8d5a2', orange: '#fcd4ad', yellow: '#f6dd9a', purple: '#cbbae6' };
const row = { display: 'flex', alignItems: 'center' };

export async function GET(_, { params }) {
  const { id } = await params, meta = Object.hasOwn(lessons, id) && lessonMeta(id);
  if (!meta) return new Response('Not found', { status: 404 });
  const { title, summary, minutes, steps } = lessons[id];
  const names = new Map();
  for (const { scene } of [...steps].reverse()) for (const e of Object.values(scene.entities)) if (['block', 'db'].includes(e.type) && e.label) names.set(plain([].concat(e.label)[0]), e.type === 'db' ? tones.purple : tones[e.color] || tones.blue);
  const chips = [...names].filter(([n]) => n.length < 22).slice(0, 5), text = plain(summary);
  return new ImageResponse(
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', height: '100%', padding: 64, background: '#f4ebe0', color: '#2b2622' }}>
      <div style={{ ...row, justifyContent: 'space-between', fontSize: 30 }}><span>SystemCraft</span><span>{plain(meta.module.title)}</span></div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', fontSize: plain(title).length > 34 ? 64 : 82, lineHeight: 1.1 }}>{plain(title)}</div>
        <div style={{ display: 'flex', marginTop: 24, fontSize: 32, lineHeight: 1.4, color: '#5b5148' }}>{text.length > 150 ? `${text.slice(0, 149).trimEnd()}…` : text}</div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
        {chips.map(([name, tone]) => <div key={name} style={{ display: 'flex', padding: '10px 20px', fontSize: 26, borderRadius: 14, border: '3px solid #2b2622', background: tone }}>{name}</div>)}
      </div>
      <div style={{ ...row, fontSize: 28 }}>{`${steps.length} animated steps · ${minutes} min · free`}</div>
    </div>,
    { width: 1200, height: 630 },
  );
}
