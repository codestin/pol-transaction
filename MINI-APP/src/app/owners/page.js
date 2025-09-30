import { Errors, createClient } from '@farcaster/quick-auth';
import { addressHoldsNft } from '@/lib/nft';
import { NFT_CONTRACT_ADDRESS } from '@/lib/config';
import styles from './page.module.css';
import { OpenUrlButton } from '@/components/OpenUrlButton';

async function getPrimaryEthAddress(fid) {
  const url = `https://api.farcaster.xyz/fc/primary-address?fid=${fid}&protocol=ethereum`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) return undefined;
  const data = await res.json();
  return data?.result?.address?.address;
}

export const dynamic = 'force-dynamic';

export default async function OwnersPage({ searchParams }) {
  const token = searchParams?.token;
  // can also hardcode to your mini app url
  const mini_app_url = 'your_mini_app_url'

  if (!token) {
    return (
      <main className={styles.container}>
        <h1 className={styles.title}>NFT Owner Area</h1>
        <p className={styles.text}>No Quick Auth token found. Please navigate here from the main page button.</p>
        <OpenUrlButton href="/" variant="secondary">Back</OpenUrlButton>
      </main>
    );
  }

  const client = createClient();
  let fid;
  try {
    const payload = await client.verifyJwt({ token, domain: mini_app_url });
    fid = payload.sub;
  } catch (e) {
    if (e instanceof Errors.InvalidTokenError) {
      return (
        <main className={styles.container}>
          <h1 className={styles.title}>Unauthorized</h1>
          <p className={styles.text}>Invalid or expired token.</p>
          <OpenUrlButton href="/" variant="secondary">Back</OpenUrlButton>
        </main>
      );
    }
    throw e;
  }

  const primaryAddress = await getPrimaryEthAddress(fid);
  if (!primaryAddress) {
    return (
      <main className={styles.container}>
        <h1 className={styles.title}>Access Denied</h1>
        <p className={styles.text}>No primary Ethereum address linked to this FID.</p>
        <OpenUrlButton href="/" variant="secondary">Back</OpenUrlButton>
      </main>
    );
  }

  const hasNft = await addressHoldsNft(primaryAddress);
  if (!hasNft) {
    return (
      <main className={styles.container}>
        <h1 className={styles.title}>Access Denied</h1>
        <p className={styles.text}>This address does not hold the required NFT.</p>
        <div className={styles.meta}>
          Checked address: <code>{primaryAddress}</code>
          <br />
          Contract: <code>{NFT_CONTRACT_ADDRESS}</code>
        </div>
        <OpenUrlButton href="/" variant="secondary">Back</OpenUrlButton>
      </main>
    );
  }

  // Authorized content
  return (
    <main className={styles.container}>
      <h1 className={styles.title}>Welcome, NFT Holder</h1>
      <p className={styles.text}>FID: {String(fid)} | Address: <code>{primaryAddress}</code></p>
      <p className={styles.text}>This page is server-rendered and gated by on-chain ownership.</p>
      <OpenUrlButton href="/" variant="secondary">Back</OpenUrlButton>
    </main>
  );
}
