# Changelog

## 0.2.2

- **No more dark band across the screen.** Worn and salvaged pads no longer have a dark diagonal streak over the display and case; the scuffs, tape, crack and flicker stay.

## 0.2.1

- **Your Spacebook photo.** On your own pad, tap the portrait on the ID card (or your face in Spacebook) to pick a picture, drag and zoom to frame it, and Use photo. It shows on your pad, and to everyone who can see your Spacebook profile: buddies, or everyone when it is public.
- Spacebook shows the photos of the people you can see instead of their initials.
- GMCP `Wristpad 1` gains `Wristpad.PhotoSet`, `Wristpad.PhotoGet` and `Wristpad.Photo`; `Status.account.photo`, card `photo` and `Result.photo` are new fields. The extension asks for the `files` capability.

## 0.2.0

- **Every program on the pad has its own screen.** Tapping a tile now opens the app on the wristpad, drawn from GMCP, instead of only typing its command:
  - **Map:** the deck scan as a grid with its legend; tap a room for what and where it is, and the ways out.
  - **BankCorp:** your accounts, a paged statement, transfers behind the bank's own confirm, Make primary, and advances you can pay down.
  - **Messages:** the mailbox, reading, reply and new texts or mail, delete one or every read message.
  - **Radio:** who you are on air as, your channels, chatter as your pad picks it up (on the screen only), transmit, the frequency list, encrypted keys, and a line for Radio commands.
  - **Gigs:** your claims with pay and time left, and your introductions. Walk away from a claim when you stand at a gig terminal.
  - **Outfit:** your outfit, its people and money, invitations.
  - **Spacebook** and **Mesh Board:** people, the feed and the boards on the pad, with a key to open the full panel.
  - **Niyanya:** your channel, the sponsor board, the feed, watching, rating and commenting, uploads.
  - **VidEd** and **TexEd:** open a recording or a text file and edit it the way the game's editors do.
  - A stopped program shows what is running and lets you start it.
- **Square tiles.** The program tiles on the home screen are square; when there are more than fit, the home screen scrolls.
- **The latch no longer covers the rail.** Folded, the pad is an 80px rail and the caution latch sits beside the buttons instead of on them.
- GMCP `Wristpad 1` gains each app's messages (80 in all), each with a schema.

## 0.1.2

- **Flush on the screen.** On μClient 2.14 and later (SDK 1.18) the pad no longer gets the host's grip strip and dashed frame while the layout is unlocked; it sits on the workspace as drawn.
- **The top-right screw closes it.** The screw at the right end of the cap is now the close button (44px target, "Close the wristpad panel"). Reopen it from Views.

## 0.1.1

- **Street pads look their age.** Standard and refurbished pads now show the full salvaged wear: tape on the case, a cracked lens corner, dead pixels, backlight bleed and the brownout flicker. Premium pads stay clean unless they are worn or damaged. Show wear and Reduce flicker still turn it off.
- **A plainer serial plate.** The plate under the screen shows only the account ID. The model name is already on the cap, and the encryption rating is on the Device screen.
- **BankCorp** no longer prints a slogan under the primary account.

## 0.1.0

- First release. The wristpad you wear on Torchship, drawn as hardware: a chamfered case in the pad's own shell (yellowed polymer, gunmetal, rugged orange, olive drab, courier black, bare cyberpad glass), an LED storage meter, a light switch when a flashlight is fitted, the port row with plugged, open and epoxied sockets, a serial plate and Back / Home / Alerts keys.
- The LCD: a seven-segment clock that ticks in game time, running programs and signal in the status bar, an ID card (your name, or "Borrowed pad"), the carrier line, the latest notes, and the 3×3 grid of programs with badges and blocked / no-module states. A pull-down shade of notifications; new notes toast on the screen.
- Screens: Device (model, condition, encryption, ports, storage, compute, modules, carrier, programs with Run / Stop, other pads), BankCorp (balances and statement, read-only), Messages (the list, then reading one). Spacebook and Mesh open their own panels when those extensions are installed; every other program opens on the pad.
- The caution latch folds the pad to a 72px rail (portrait, programs, badges) with notes in a flyout beside it. The fold and the screen are kept per world.
- Wear follows the pad (refurbished and damaged pads look salvaged); settings Backlight (pad / amber / green / ice), Reduce flicker, Show wear and Alerts. Reduce motion, Calm and Reduce flicker stop every flicker, blink, boot flash and slide.
- On μClient hosts with `mu.panels.size` (SDK 1.17) the pad is a bare column left of the terminal that folds by resizing; on older hosts it is a framed panel with the fold drawn inside.
- GMCP `Wristpad 1`: in `Wristpad.Status`, `Note`, `Result`, `Bank`, `Mail`, `Message`; out `Wristpad.Get`, `Light`, `Run`, `Stop`, `Open`, `Bank`, `Mail`, `Read`, each with a schema.
- `ctx.api('wristpad')`: `status(sid?)`, `refresh(sid?)`.
