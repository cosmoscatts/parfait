# Parfait

[简体中文](README.md) · English · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

Parfait is a lightweight Vue 3 and TypeScript admin template. The starter connects to an HTTP backend by default. Three optional demo accounts let you trace how a role affects navigation, search results, direct links and active sessions. The demo runs entirely in the browser.

Guides in Chinese · [First business page](docs/first-page.md) · [Connect a backend](docs/backend.md) · [Coding agent guide](AGENTS.md)

![Parfait dashboard showing users by role, page access and recent changes](docs/images/dashboard-en.png)

The [Netlify demo](https://parfait.netlify.app/) may run a different version. Run `pnpm dev:demo` locally to reproduce the screenshots and the walkthrough below.

## Run locally

Use [Node.js 22.23.3](.nvmrc) and pnpm 9.15.1. Skip the nvm steps if you already have the matching Node.js version.

```sh
git clone https://github.com/cosmoscatts/parfait.git
cd parfait
nvm install
nvm use
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

| Use case                               | Development     | Build             |
| -------------------------------------- | --------------- | ----------------- |
| Connect your backend                   | `pnpm dev`      | `pnpm build`      |
| Try the browser demo without a backend | `pnpm dev:demo` | `pnpm build:demo` |

The default sign-in requires a backend at `/api`. Set `VITE_BASE_API_URL` in `.env.development.local` to change it. You can remove the entire `demo/` directory without editing the starter. Both builds write to `dist/`. Use `pnpm build` for your application.

Open [localhost:3333](http://localhost:3333/) and select **EN** in the top right. After sign-in, the language switch is in the toolbar or the mobile navigation drawer. Use localhost or HTTPS so Web Crypto is available when creating users or changing passwords.

## Try a permissions change

Run `pnpm dev:demo` and choose a demo account on the sign-in page to fill in its credentials. All three accounts start with the password `123456`.

| Username | Initial role | Default access                      |
| -------- | ------------ | ----------------------------------- |
| `admin`  | Admin        | Dashboard, Users, Roles and Profile |
| `test2`  | User admin   | Dashboard, Users and Profile        |
| `test1`  | Guest        | Dashboard and Profile               |

1. Sign in as `admin`. Open a fresh tab in the same browser, navigate to the sign-in page and sign in as `test2`.
2. In the second tab, press `⌘K` or `Ctrl+K` and search for “Roles”. The page is absent from the results. Opening `#/system/role` directly leads to a 403 page.
3. In the admin tab, open **Administration → Roles**. Edit **User admin**, select **Roles** and save.
4. The second tab signs out. Select `test2` again. The desktop preview and the menu after sign-in now reflect the new access. Use the admin account to remove that permission when finished.

<details>
<summary>Preview the sign-in page</summary>

![English sign-in page with a preview of the selected account's permissions](docs/images/login-en.png)

</details>

## Where to start

| To change                                                        | Open                                                                                                                     |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Menus, routes and access checks                                  | [Session menus](src/types/session.ts), [routes](src/router/routes), [route guard](src/router/guards/permission-guard.ts) |
| Users, roles, avatars and passwords                              | [Pages](src/views), [HTTP API](src/server/api), [backend guide](docs/backend.md)                                         |
| Sidebar and top navigation, tabs, 14 accent colors and dark mode | [Layouts](src/layouts), [settings](src/config/settings.ts)                                                               |
| Chinese and English text                                         | [Translations](src/i18n), [language switch](src/components/LanguageToggle.vue)                                           |

### Data and reset

The demo saves users, roles, avatars and password changes in the current origin's `localStorage`. Sessions live in `sessionStorage`. Use fictitious data and a demo-only password. A production system needs server-side authentication, authorization and persistence.

To restore the sample data, sign out, remove only `PARFAIT_DEMO_V1` from local storage in your browser's developer tools and reload. This discards locally created accounts, avatars, roles and password changes. The language preference is stored separately as `PARFAIT_LANGUAGE`.

## Verify and build

```sh
pnpm check
pnpm exec playwright install chromium
pnpm test:e2e --workers=3
pnpm preview
```

`pnpm check` runs type checking, ESLint, Stylelint, Vitest and the production build. Playwright serves the latest `dist/`. Run `pnpm build` first when running browser tests separately. On macOS and Linux, you can use an existing Chrome installation with `PLAYWRIGHT_CHANNEL=chrome pnpm test:e2e --workers=3`.

For the demo suite, run `pnpm build:demo` followed by `pnpm test:e2e:demo --workers=3`.

Serve `dist/` from a domain root or a subdirectory. The repository includes a [Netlify configuration](netlify.toml) and a [manual Pages deployment](.github/workflows/ci.yml). See [deployment instructions](CONTRIBUTING.md#deployment).

## License

[MIT](LICENSE) © Cosmoscatts
