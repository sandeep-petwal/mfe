# Minimal runtime micro frontend

A minimal learning project that demonstrates how two independently built React applications compose one page using TypeScript, Vite, and `@module-federation/vite`.

- **Shell (host, port 5000):** owns the page and loads checkout at runtime.
- **Checkout (remote, port 5001):** exposes a component and also runs standalone.
- **Two independent pnpm projects:** each has its own package.json and lockfile, with no monorepo tooling.

## Table of contents

- [TL;DR: if you know React](#tldr-if-you-know-react)
- [What is Module Federation?](#what-is-module-federation)
- [Start here: two apps, one page](#start-here-two-apps-one-page)
- [What happens when the shell opens?](#what-happens-when-the-shell-opens)
- [How the files connect](#how-the-files-connect)
- [If the apps move into separate repositories](#if-the-apps-move-into-separate-repositories)
- [How separate production deployments work](#how-separate-production-deployments-work)
- [Development](#development)
- [Production preview](#production-preview)
- [Independent update experiment](#independent-update-experiment)
- [Verification performed](#verification-performed)

## TL;DR: if you know React

In a normal React app, `import CheckoutPage from "./CheckoutPage"` includes the component in that application's build. Changing checkout means rebuilding and deploying that application.

Here, checkout is a separate React project with its own build. **The shell downloads its component when the page runs, then renders it like a normal React component.**

- **Micro frontends** are the architectural approach: different parts of a frontend can be built and deployed independently.
- **Module Federation** is the loading mechanism we use: checkout exposes `CheckoutPage`, and the shell loads it through `remoteEntry.js` and the JavaScript chunks it references.
- **Host** means the app loading the component (`shell`). **Remote** means the app supplying it (`checkout`).
- `React.lazy` waits for the asynchronous component import; it is a React feature, not Module Federation itself. `Suspense` shows the loading message, and `ErrorBoundary` handles failures.
- Once loaded, checkout uses ordinary React props, state, hooks, and callbacks. The servers serve code; **the browser runs it**. User details still need to be provided, for example through props, and backend requests still need real authentication.
- Checkout can publish a compatible update at the same remote URL without rebuilding the shell. This independent release is the main benefit demonstrated here.

**Start with one React app unless you need this independence.** Feature folders and components already provide code organization. Micro frontends add coordination around component contracts, shared dependencies, loading failures, and deployments. They become useful when separate teams need independent ownership and releases; having several developers alone does not require them.

## What is Module Federation?

**Module Federation lets one independently built application load JavaScript modules from another application while it runs.** A module can export a React component, such as our `CheckoutPage`. Micro frontends describe how we split ownership and releases; Module Federation supplies the mechanism that connects the code in this demo.

With an ordinary local import, your build tool finds the component in your project and includes its code in your application's build:

```tsx
import CheckoutPage from "./CheckoutPage";
```

With federation, the shell asks for a component published by another project:

```tsx
const CheckoutPage = lazy(() => import("checkout/CheckoutPage"));
```

`checkout/CheckoutPage` is a configured remote import, not a local file path or a package the shell installs. Here is how its name connects to the code:

1. Checkout's federation config exposes `"./CheckoutPage": "./src/CheckoutPage.tsx"`.
2. Shell's federation config maps the remote alias `checkout` to `http://localhost:5001/remoteEntry.js`.
3. The `@module-federation/vite` plugin prepares those connections during development and builds. Its runtime code in the browser loads the remote entry, coordinates shared dependencies such as React, and obtains the exposed module and its required JavaScript chunks.
4. The import resolves to the module's exports. `React.lazy` uses its default component export, and React renders `<CheckoutPage onOrder={handleOrder} />` like an ordinary component.

`remoteEntry.js` is generated JavaScript that provides access to the remote's exposed modules. You do not write it yourself or copy checkout's source into shell. Checkout must serve the entry and the other generated files it needs.

**Federation loads code; React renders the UI.** The downloaded component runs in the shell's browser page and can receive props and call callbacks normally. Federation does not supply user authentication, backend APIs, or automatic compatibility between changing component interfaces.

## Start here: two apps, one page

Imagine the shell is a shop's outer page and checkout is a section supplied by another team. The shell decides where to show checkout. The checkout team owns the code for that section.

**A repository stores source code. A server serves built JavaScript. The browser downloads and runs that JavaScript.** The browser does not clone a GitHub repository.

```mermaid
flowchart LR
    S["Shell server<br/>localhost:5000"] -->|"Sends shell HTML and JavaScript"| B
    C["Checkout server<br/>localhost:5001"] -->|"Sends checkout JavaScript when requested"| B
    B["Browser<br/>One page containing shell + checkout"]
```

Open **`http://localhost:5000`** to use the combined page. The browser obtains code from both servers. Checkout appears inside the shell's React tree, on the same page. It is not an iframe or a redirect.

### What happens when the shell opens?

```mermaid
sequenceDiagram
    participant U as User
    participant B as Browser
    participant S as Shell server :5000
    participant C as Checkout server :5001
    U->>B: Open localhost:5000
    B->>S: Request the shell page and its JavaScript
    S-->>B: Shell HTML and JavaScript
    Note over B: Shell starts rendering<br/>React.lazy requests checkout/CheckoutPage<br/>Suspense shows Loading checkout…
    B->>C: Request /remoteEntry.js
    C-->>B: Entry code describing how to load checkout
    B->>C: Request the needed checkout JavaScript chunks
    C-->>B: CheckoutPage implementation
    Note over B: React renders CheckoutPage inside shell<br/>Shared React dependencies are reused
    U->>B: Increase quantity, then click Place order
    Note over B: Checkout calls onOrder(qty)<br/>Shell updates its own ordered quantity state
```

The network requests above load frontend code. The order callback is a normal function call inside the browser; this demo does not send an order to a backend.

### How the files connect

| File | Simple explanation |
| --- | --- |
| `checkout/src/CheckoutPage.tsx` | The actual checkout component: heading, quantity, and order button. |
| `checkout/vite.config.ts` | Publishes that component under the public name `./CheckoutPage` and creates `remoteEntry.js`. |
| `shell/vite.config.ts` | Tells the shell that the name `checkout` points to `http://localhost:5001/remoteEntry.js`. |
| `shell/src/App.tsx` | Uses `lazy(() => import("checkout/CheckoutPage"))` and passes the order callback. |
| `checkout/src/CheckoutPage.module.css` | Styles the component with scoped class names, so its styles load in standalone and host modes. |
| `shell/src/remotes.d.ts` | Describes the remote component's props for TypeScript. It does not fetch or validate the deployed code. |

`remoteEntry.js` is the entry point to checkout's published modules. Think of it as a directory: the federation runtime uses it to find and load the component code. The checkout server must also serve the other generated files referenced by this entry.

`Suspense` supplies the waiting message. `ErrorBoundary` supplies **Checkout is unavailable** if loading or rendering fails. The two apps share React and React DOM as singletons so they can render together using compatible shared dependencies.

## If the apps move into separate repositories

Moving the folders into different repositories does not change the browser's loading process. The shell still finds checkout through its remote URL.

```mermaid
flowchart TD
    subgraph CheckoutTeam["Checkout team"]
        CR["Clone checkout repository"] --> CD["pnpm install + pnpm dev"]
        CD --> CS["Open localhost:5001<br/>Develop checkout standalone"]
    end
    subgraph Integration["Check both apps together"]
        SR["Also clone shell repository"] --> SD["pnpm install + pnpm dev"]
        SD --> SP["Open localhost:5000"]
    end
    CD -->|"Keep checkout server running"| SP
    SP --> RESULT["Shell loads local checkout<br/>Test appearance and onOrder callback together"]
```

For everyday checkout work, the checkout team can run only its own app. For integration testing in this simple setup, a developer clones both repositories and runs both servers. Opening checkout directly works because `onOrder` is optional; the shell supplies it when integrating the component.

A shell developer can instead point their local shell at a shared development checkout deployment. They then need only the shell repository unless they are changing checkout too. This demo currently points at local checkout; environment-specific URLs would be an additional configuration change.

## How separate production deployments work

The domains below are examples. This repository currently uses localhost URLs.

```mermaid
flowchart TD
    SR["Shell GitHub repository"] --> SB["Shell pipeline<br/>pnpm install --frozen-lockfile<br/>pnpm build"]
    SB --> SH["Deploy shell dist folder<br/>https://app.example.com"]
    CR["Checkout GitHub repository"] --> CB["Checkout pipeline<br/>pnpm install --frozen-lockfile<br/>pnpm build"]
    CB --> CH["Deploy checkout dist folder<br/>https://checkout.example.com"]
    U["User opens app.example.com"] --> SH
    SH --> B["Shell starts in the user's browser"]
    B -->|"Browser requests remoteEntry.js and checkout chunks"| CH
    CH --> P["Browser renders checkout inside the shell page"]
```

Each pipeline builds and uploads its own app. Production hosting serves the generated files; `pnpm preview` is for checking a build locally. The production shell must be configured with `https://checkout.example.com/remoteEntry.js` instead of the localhost address. With this demo's configuration style, the remote URL is chosen when the shell is built.

### Example: the checkout team changes v1 to v2

1. The checkout team changes its heading to **Checkout v2** and builds checkout.
2. Its pipeline deploys the new checkout files at the existing checkout URL.
3. The shell's deployed files stay the same.
4. On a fresh page load, the browser fetches the updated checkout entry and component, subject to the hosting cache configuration.
5. The user sees **Checkout v2** inside the shell. An already open page does not automatically replace its loaded component.

This works because the shell loads checkout at runtime. It does not copy the checkout implementation into the shell's build. The independent update experiment below reproduces this process locally.

Teams still agree on a **component contract**: keep the module name, default component export, and expected props compatible. Changing `onOrder(qty: number)` to accept a different value requires coordination with the shell team. A heading change does not.

For production, configure cross-origin access, refresh the remote entry promptly, and retain older hashed chunks long enough for existing sessions to finish loading. Keep a previous checkout release available for rollback. These hosting details support independent releases; they are not implemented by the demo itself.

## Development

Requires Node 22.12+ (tested with 22.23.5) and pnpm 12.23.0, pinned in each app’s `packageManager` field. Run the following commands in two separate terminals.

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

The initial demo was checked with the following scenarios:

- Both `pnpm build` commands passed (strict TypeScript plus Vite).
- Browser verified dev federation, standalone checkout, quantity increment, and order callback.
- Browser verified preview federation and v2 after rebuilding only checkout; shell's built index checksum stayed unchanged.
- Browser verified the unavailable fallback after stopping checkout.
- Restored v1, rebuilt checkout, and stopped all demo servers.

Configuration was written after reading the installed `@module-federation/vite` **1.26.2** README, including its explicit `type: "module"` host remote example. Each app has its own package.json and pnpm-lock.yaml; there is no workspace or monorepo tooling.
