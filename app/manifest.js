export default function manifest() {
  const icon = (size, purpose) => ({ src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose });
  return {
    name: 'SystemCraft', short_name: 'SystemCraft', description: 'An interactive engineering course with animated diagrams.',
    start_url: '/', display: 'standalone', background_color: '#fff4d9', theme_color: '#ffd84a', icons: [icon(192, 'any'), icon(512, 'any'), icon(512, 'maskable')],
  };
}
