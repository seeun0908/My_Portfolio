import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '너의 결혼식',
    short_name: '너의 결혼식',
    description: '하객으로서 청첩장 모임과 결혼식 일정을 관리하고 기록하는 도구',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#ffffff',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  };
}
