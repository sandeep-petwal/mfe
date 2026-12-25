# Minimal runtime micro frontend

Two independent pnpm projects; run each command in its own terminal. Node 22.12+ is required (tested with 22.23.5). Use pnpm 12.23.0, pinned in each app’s `packageManager` field.

## Development

```sh
cd checkout
pnpm install --frozen-lockfile
pnpm dev
```

```sh
cd shell
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:5000 for the shell or http://localhost:5001 for standalone checkout. Ports are strict in dev and preview. Click Quantity to increment it, then Place order to display that quantity in the shell.

## Production preview

Stop the dev servers first. In the checkout terminal:

```sh
pnpm build
pnpm preview
```

In the shell terminal:

```sh
pnpm build
pnpm preview
```

The shell lazily imports `checkout/CheckoutPage`. Federation fetches `http://localhost:5001/remoteEntry.js` at runtime; checkout owns the component and the shell receives orders through an optional callback. React and React DOM use matching exact versions and singleton sharing. The shell declares the remote's TypeScript contract in `src/remotes.d.ts`; generated federation types are disabled.

## Independent update experiment

With both previews running, change `Checkout v1` to `Checkout v2` in `checkout/src/CheckoutPage.tsx`. Run `pnpm build` in checkout only, then refresh the shell. It shows v2 without rebuilding the shell. Restore v1 and rebuild checkout to reset.

Stop checkout and refresh the shell to see `Checkout is unavailable`. Restart checkout and refresh to recover. Stop each server with Ctrl+C.

## Verification performed

- Both `pnpm build` commands passed (strict TypeScript plus Vite).
- Browser verified dev federation, standalone checkout, quantity increment, and order callback.
- Browser verified preview federation and v2 after rebuilding only checkout; shell's built index checksum stayed unchanged.
- Browser verified the unavailable fallback after stopping checkout.
- Restored v1, rebuilt checkout, and stopped all demo servers.

Configuration was written after reading the installed `@module-federation/vite` **1.26.2** README, including its explicit `type: "module"` host remote example. Each app has its own package.json and pnpm-lock.yaml; there is no workspace or monorepo tooling.
