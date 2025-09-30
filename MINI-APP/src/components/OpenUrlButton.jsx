"use client";

import { sdk } from '@farcaster/miniapp-sdk';
import cls from './OpenUrlButton.module.css';

export function OpenUrlButton({ href, children, variant = 'secondary', fullWidth = false, className = '' }) {
  const onClick = async () => {
    const url = new URL(href, window.location.origin).toString();
    await sdk.actions.openUrl({ url });
  };

  const classes = [cls.btn, cls[variant], fullWidth ? cls.fullWidth : '', className].filter(Boolean).join(' ');

  return (
    <button type="button" className={classes} onClick={onClick}>
      {children}
    </button>
  );
}

