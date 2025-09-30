import styles from './page.module.css';
import { MiniAppActions } from '@/components/MiniAppActions';
import { APP_ORIGIN } from '@/lib/config';

export const metadata = {
  title: 'NFT Gated Mini App',
  description: 'Mint + NFT-gated page (SSR)',
  other: {
    'fc:frame': JSON.stringify({
      version: 'next',
      imageUrl: `${APP_ORIGIN}/frame-preview.png`,
      button: {
        title: 'Open App',
        action: {
          type: 'launch_frame',
          name: 'NFT-Gated Mini App',
          url: `${APP_ORIGIN}/`,
          splashImageUrl: `${APP_ORIGIN}/frame-splash.png`,
          splashBackgroundColor: '#0d0d0d',
        },
      },
    }),
  },
};

export default function Home() {
  return (
    <main className={styles.container}>
      <h1 className={styles.title}>NFT Gated Mini App</h1>
      <p className={styles.subtitle}>Example mini app for minting and NFT-gating.</p>
      <MiniAppActions />
    </main>
  );
}
