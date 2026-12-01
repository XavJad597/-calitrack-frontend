# CaliTrack

Open-source calorie tracker with a focus on Surinamese and Caribbean food
("Local Food Commons"). Food data from [Open Food Facts](https://openfoodfacts.org) (ODbL).

## Repo layout

```
calitrack/
├─ mobile/     React Native CLI app (TypeScript, Android first)
├─ backend/    Spring Boot API + Flyway migrations   (next step)
└─ docker-compose.yml  Postgres + Mailpit for local dev (next step)
```

## Mobile app – run it (Windows, cmd)

```cmd
cd mobile
npm install
npx react-native run-android
```

Checks:

```cmd
npm run typecheck
npm run lint
npm test
```

The app talks to `http://10.0.2.2:8080` in debug builds (Android emulator → your PC).
On a phone over USB: `adb reverse tcp:8080 tcp:8080` and change `DEV_API_URL` in
`mobile/src/config/env.ts` to `http://localhost:8080`.

### App structure (`mobile/src`)

| Folder | What lives there |
|---|---|
| `theme/` | Design tokens from `design-rules.md` – the only place hex colors may appear |
| `config/` | API base URL per build type |
| `api/` | Fetch client (JWT header, refresh on 401), React Query client |
| `components/` | Shared UI: `AppText`, `Button`, `Card`, `Screen`, `Fab` |
| `navigation/` | Root stack (auth vs. signed-in), bottom tabs, route types |
| `features/<area>/` | `auth`, `home`, `diary`, `food`, `progress`, `profile`, `recipes` |

Screens S01–S12 are placeholders that follow the navigation map; each one is
replaced by the real screen when its feature is built.

## License

Code: MIT (see `LICENSE`). Food data: Open Food Facts, ODbL.
