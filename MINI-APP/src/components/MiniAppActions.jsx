"use client";

import { useState } from 'react';
import { sdk } from '@farcaster/miniapp-sdk';
import { encodeFunctionData } from 'viem';
import styles from './MiniAppActions.module.css';
import { NFT_CONTRACT_ADDRESS, CHAIN } from '@/lib/config';

const mintAbi = [
  { type: 'function', name: 'mint', stateMutability: 'nonpayable', inputs: [], outputs: [] },
];

async function ensureBase() {
  try {
    const chainId = await sdk.wallet.ethProvider.request({ method: 'eth_chainId' });
    const dec = typeof chainId === 'number' ? chainId : parseInt(chainId, 16);
    if (dec !== CHAIN.chainId) {
      await sdk.wallet.ethProvider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: CHAIN.chainIdHex }] });
    }
  } catch (e) {
    console.error('Network check/switch failed', e);
  }
}

export function MiniAppActions() {
  const [status, setStatus] = useState('');
  const [statusClass, setStatusClass] = useState('muted');
  const [loading, setLoading] = useState(false);

  const onMint = async () => {
    try {
      setLoading(true);
      setStatus('Preparing transaction...');
      setStatusClass('muted');
      await ensureBase();
      const accounts = await sdk.wallet.ethProvider.request({ method: 'eth_requestAccounts' });
      if (!accounts || !accounts[0]) throw new Error('No wallet');
      const from = accounts[0];
      const data = encodeFunctionData({ abi: mintAbi, functionName: 'mint', args: [] });
      const txHash = await sdk.wallet.ethProvider.request({
        method: 'eth_sendTransaction',
        params: [{ from, to: NFT_CONTRACT_ADDRESS, data }],
      });
      console.log('Mint tx sent:', txHash);
      setStatus(`Mint submitted: ${txHash}`);
      setStatusClass('success');
    } catch (err) {
      console.error('Mint failed', err);
      setStatus('Mint failed: ' + (err?.message || String(err)));
      setStatusClass('error');
    }
    setLoading(false);
  };

  const onGoOwners = async () => {
    try {
      setLoading(true);
      setStatus('Authenticating...');
      setStatusClass('muted');
      const { token } = await sdk.quickAuth.getToken();
      const url = new URL(window.location.origin + '/owners');
      url.searchParams.set('token', token);
      await sdk.actions.openUrl({ url: url.toString() });
    } catch (err) {
      console.error('Auth/nav failed', err);
      setStatus('Could not authenticate: ' + (err?.message || String(err)));
      setStatusClass('error');
    }
    setLoading(false);
  };

  return (
    <>
      <div className={styles.row}>
        <button className={styles.primary} onClick={onMint} disabled={loading}>Mint</button>
        <button className={styles.secondary} onClick={onGoOwners} disabled={loading}>NFT Owner Access Only →</button>
      </div>
      {status ? <div className={`${styles.msg} ${styles[statusClass]}`}>{status}</div> : null}
      <div className={styles.info}>
        <div>Contract: <code>{NFT_CONTRACT_ADDRESS}</code></div>
        <div>Chain: Base ({CHAIN.chainId})</div>
      </div>
    </>
  );
}
