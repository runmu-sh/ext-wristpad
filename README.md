# Torchship Wristpad Companion

A [μClient](https://runmu.sh) extension for [Torchship](https://torchship.org): the wristpad your character wears, drawn as the hardware it is. The clock, carrier and storage, your notes, the programs on the pad, BankCorp and Messages, and the light switch, from the game's `Wristpad 1` GMCP package.

- **Home:** status bar (time, running programs, signal), ID card, carrier line, latest notes, the program grid with badges.
- **Alerts:** a pull-down shade of notifications; new ones toast on the screen.
- **Device, BankCorp, Messages:** native screens. BankCorp is read-only.
- **Spacebook, Mesh:** open the Spacebook and Mesh companion panels when installed, else run on the pad.
- **Fold:** the caution latch folds the pad to a slim rail; notes show beside it.
- **Looks like your pad:** shell, wear and backlight follow the pad's family and condition. Settings can pick the backlight, turn off wear, and give a steady screen (Reduce flicker; Reduce motion and Calm do the same).

## Settings

| Key | Kind | Default | |
| --- | --- | --- | --- |
| `backlight` | pad · amber · green · ice | pad | The screen color. |
| `steady` | toggle | off | No brownouts, blinking lights or boot flash. |
| `wear` | toggle | on | Scuffs, yellowing and repairs. |
| `alerts` | toggle (per world) | on | Toast new notes. |

## GMCP

Package `Wristpad 1` (schemas in `schema/`). In: `Wristpad.Status`, `Wristpad.Note`, `Wristpad.Result`, `Wristpad.Bank`, `Wristpad.Mail`, `Wristpad.Message`, `Wristpad.Photo {key, token, data}`. Out: `Wristpad.Get`, `Wristpad.Light {on?}`, `Wristpad.Run|Stop|Open {app}`, `Wristpad.Bank {}`, `Wristpad.Mail {}`, `Wristpad.Read {n}`, `Wristpad.PhotoSet {data}`, `Wristpad.PhotoGet {key?}`.

Photos: `Status.account.photo` and each Spacebook card's `photo` are a token ('' none). The panel fetches a picture once per token with `PhotoGet` and keeps it; the game decides who may see one (themself, buddies, or everyone when the profile is public). `PhotoSet` sends a JPEG of 208×240 under 22,000 characters; the game answers `Wristpad.Result {action: photoset, ok, text, photo}`. Needs the `files` capability for the picker.

## API

`ctx.api('wristpad')` → `{ status(sid?): WristpadStatus | null, refresh(sid?): Promise<boolean> }`.

## Develop

```sh
npm install
npm run dev        # http://localhost:5199/ — load it in μClient (Extensions → Advanced → Developer)
npm run build && npm run typecheck && npm test
```

There is no game in a plain dev client. Open μClient with `?ext-dev=http://localhost:5199/&wpdemo=refurb` (or `pro`, `standard`, `rugged`, `milspec`, `courier`, `cyber`, `nopad`) to run the panel on synthetic fixtures. The extension activates only on its first `Wristpad` GMCP message, so wake it once from the dev console with `(await import('/src/core/bus.ts')).emit('gmcp', { sid: __client.activeSid, pkg: 'Wristpad.Status', data: {} })` (the empty status is ignored; the demo feed takes over). The choice is kept for the tab, as μClient drops the query after boot. The demo feed and fixtures are left out of `npm run build`.

## License

MIT
