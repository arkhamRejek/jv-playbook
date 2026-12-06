# JV Playbook

An interactive basketball playbook for phones. Pick a play, tap your number, and see your job
in a 2D diagram or on a 3D court.

No build step, no framework: plain HTML, CSS and JavaScript modules, served as they are.

## Files

| File | What it is |
|---|---|
| `index.html` | The page GitHub Pages serves. It only calls `mount()`. |
| `js/plays.js` | **All the plays.** One format, read by both views. Edit plays here. |
| `js/app.js` | The app and the 2D diagram. Exports `mount(root)`. |
| `js/timeline.js` | Works out where everyone is at any second of a play. No drawing. |
| `js/view3d.js` | The 3D court (Three.js from a CDN). Loaded only when someone taps 3D. |
| `js/template.js` | The page markup. |
| `css/app.css` | The styles. |

## Play data

The format is described at the top of `js/plays.js`. Court units are 10 per foot.
Every move has a start time `t` and a length `dur` in seconds. Values marked `derived:true`
were generated from the old data (where a whole step ran in one beat): change them by hand
and delete the flag.

The 2D view still runs each step in one beat and ignores `t` / `dur`. The 3D view uses them.

## Full screen

The expand button pins the app over the whole window: the court takes all the room, the words
shrink to one line, and every control still works. It is not the browser's own full screen
(iPhones and the Onusly frame don't allow that). On a phone held sideways the court goes on the
left and the controls stack on the right.

## 3D

- Half court and full court. The court is picked from the play's `court` field.
- Players are capsules. Everything that draws a person is in the `Player` class in
  `js/view3d.js`: replace `buildBody()` with a rigged GLB and drive an `AnimationMixer`
  from `setAction()`.
- Offense plays have no defenders in the data, so the 3D view generates five (marked X):
  a 2-3 zone on `zone:true` plays, man-to-man on the rest. The rules are in `js/timeline.js`
  under "Automatic defense". Set `autoDefense:false` on a play to switch it off.
- Follow camera: pick your number in 3D and the camera sits behind your player. The camera
  button cycles Follow, Broadcast, Corner, Behind, Above.
- Captions over the court: the step's name, plus a call-out for passes, screens and closeouts.
- Arrows on the floor show each move as its step starts: yours yellow, a pass dashed, a screen
  ending in a crossbar.
- A screener shows a SCREEN tag, crossed arms, and a ring and wall line on the floor.

## Run it on your computer

    python3 -m http.server 8000

then open http://localhost:8000.

## Where it runs

- GitHub Pages serves this repo directly.
- The Onusly "Playbook" page loads the same code from here. Its Custom code block holds only:

      import('https://<user>.github.io/jv-playbook/js/app.js').then(m => m.mount(root))

  So a push here updates both. GitHub Pages can take a few minutes to show a change.

The team password is a casual gate only: this code is public.
