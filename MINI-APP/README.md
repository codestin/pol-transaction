NFT-Gated Farcaster Mini App (Next.js)
=====================================

Server-rendered Farcaster mini app with:
- Hardcoded fc:frame metadata emitted on the SSR root page
- Client component that mints via Mini App SDK ethProvider + viem
- NFT-gated SSR page using Quick Auth JWT + on-chain check via viem

Quick links
- Root SSR with frame: src/app/page.js
- Gated SSR page: src/app/owners/page.js
- Client mint/actions: src/components/MiniAppActions.jsx
- Frame init per docs: src/lib/frame.js and src/components/FrameInit.jsx

Requirements
- Node 18+
- A Base mainnet RPC URL (optional; defaults to public)
- An ERC-721 contract that supports `mint()` and `balanceOf(address)`

Setup
1) Install dependencies

   npm install

2) Create `.env.local` (or use environment variables) based on `.env.example`:

   - `APP_ORIGIN`: public base URL used in `fc:frame` metadata (e.g. https://your-domain.tld)
   - `BASE_RPC_URL`: RPC URL for server reads (e.g. Base mainnet HTTPS endpoint)
   - `NFT_CONTRACT_ADDRESS`: your ERC-721 contract address

3) Add preview/splash images

   Replace placeholders at:
   - public/frame-preview.png
   - public/frame-splash.png

4) Run the app

   npm run dev

   Open http://localhost:3000

How it works

- Mini app client behavior: src/components/MiniAppActions.jsx
  - Uses `@farcaster/miniapp-sdk` to:
    - request accounts, switch chain to Base, and submit the transaction with `eth_sendTransaction`.
    - obtain Quick Auth token with `sdk.quickAuth.getToken()` and `sdk.actions.openUrl` to navigate to `/owners`.
  - Uses `viem` to encode `mint()` data.
  - Shows inline status messages instead of alerts.

- Mini app bootstrap: src/lib/frame.js + src/components/FrameInit.jsx
  - `initializeFrame()` sets up context and calls `sdk.actions.ready()`.
  - `FrameInit` is injected in `src/app/layout.js` so it runs in the mini app.

- NFT-gated page: src/app/owners/page.js
  - Verifies the Quick Auth JWT server-side with `@farcaster/quick-auth` (no secrets required).
  - Resolves the user’s primary ETH address via `GET /fc/primary-address?fid=...&protocol=ethereum`.
  - Confirms ownership by reading `balanceOf(address)` with viem against `NFT_CONTRACT_ADDRESS`.
  - Renders access denied/authorized states server-side.

Configuration
- Chain: Base mainnet (chainId 8453) is hardcoded in src/lib/config.js.
- Contract address: set `NFT_CONTRACT_ADDRESS` (env or edit config file).
- RPC URL: set `BASE_RPC_URL` if you prefer a custom provider; defaults to Base mainnet public endpoint.
- App origin: set `APP_ORIGIN` so `fc:frame` has absolute URLs.

Notes
- If instead of checking for primary ETH address you want to check for secondary ones, you'll need to utilize Neynar's API.
- You can update the EVM to be any chain in src/lib/config.js

Scripts
- Dev: `npm run dev`
- Build: `npm run build`
- Start: `npm run start`

