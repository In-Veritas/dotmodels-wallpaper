# Dotmodels Wallpaper

Whales, fish, corals and proteins, rendered as moving points on a black desktop. No labels, menus or network requests. The animation uses the models and motion from [In:Veritas](https://gabrielverite.com) and [Dotmodels](https://github.com/In-Veritas/dotmodels).

<img src="docs/blue.png" width="49%" alt="Blue whale"> <img src="docs/insulin.png" width="49%" alt="Insulin">

## Install on Linux with KDE Plasma 6

Extract the Plasma archive and run these commands from the extracted directory, in a terminal in your own Plasma session.

```sh
python3 desktop.py status
python3 desktop.py install
```

The installer uses Python 3, the Qt 6 D-Bus command line tool and Plasma 6. The wallpaper requires Qt 6 WebEngine for QML, the Plasma task manager and WebGL 2. On Debian family systems, look for the package named `qml6-module-qtwebengine` if the WebEngine module is missing. Installation is per user and requires no server, system service or administrator access. Tested on Plasma 6.6.7 and Wayland with Intel graphics.

The installer activates all currently attached screens on the current activity. Run it again after connecting another monitor if needed. To select a single screen manually after installation, choose **Dotmodels** in Plasma's desktop wallpaper settings.

To return to the previous wallpaper, run

```sh
python3 desktop.py restore
```

Restore changes only active desktops that still use Dotmodels. It leaves the plugin installed. The previous plugin IDs and a safety copy of the original Plasma configuration stay under `~/.local/state/dotmodels-wallpaper/`. The installer respects XDG data, state and config directories. The private configuration copy stays outside this repository. Do not publish that folder. Each update keeps the prior plugin directory in the same backup location.

## Controls

Use the following gestures on a clear part of the desktop. Plasma keeps its ordinary mouse gestures.

| Gesture | Result |
| --- | --- |
| Shift + left drag | Rotate |
| Shift + mouse wheel | Zoom |
| Shift + double-click | Reset the camera |

Desktop gestures depend on the Plasma containment and any configured shortcuts. The camera resets with each new model. Manual zoom can intentionally exceed the frame.

## Playback

Each five-minute slot contains a slow point reveal and a six-second fade at the end. All 17 models play in shuffled order before the next round starts. Screens use the same clock. Playback continues behind maximized and full-screen windows, including transparent terminals. This uses more power than pausing behind opaque windows. To opt back into per-screen pausing, set `pauseWhenCovered` to `true` in `package/contents/web/wallpaper.js` and reinstall. After a pause the screen goes directly to the current slot. The scene uses one model at a time, targets 30 frames per second and caps the canvas at about 2.07 megapixels per display.

The framing is sampled over each motion cycle, including lunges and fin movements. The automatic camera fits the whole motion into the central 76.5% of the screen, with about 11.75% clearance at each end of the limiting dimension. The molecular models rotate as their parts move. Their motion is illustrative. Protein coordinates come from the Protein Data Bank entries [1MSO](https://www.rcsb.org/structure/1MSO), [3RGK](https://www.rcsb.org/structure/3RGK), [1A6M](https://www.rcsb.org/structure/1A6M), [3LYF](https://www.rcsb.org/structure/3LYF) and [5OPG](https://www.rcsb.org/structure/5OPG).

## Portable web version

Open `package/contents/web/index.html` in a recent WebGL 2 browser, or extract the web ZIP and open its `index.html`. Use plain drag, wheel and double-click here. Keep the directory structure intact. The same files can be used in a Linux wallpaper host that supports local HTML, JavaScript, WebGL 2 and gzip decompression streams. Window detection and input forwarding in this case depend on the host. Native desktop integration is currently for KDE Plasma 6.

## Development

All assets are included. From a repository checkout, use Node 22 or newer for the geometry and timing tests. The optional graphical preview uses PyQt6 with Qt Quick and Qt Test. A preview outside Plasma may lack permission to query the window list on Wayland.

```sh
node tests/geometry.cjs
python3 -m unittest discover tests
python3 desktop.py probe test
python3 desktop.py probe test-pause
python3 desktop.py probe gallery
python3 tools/pack.py
```

The gallery writes previews to `.work/`. The packer builds the Linux archive and the standalone web archive in `build/`. To regenerate the compressed files from a sibling website checkout, run `node tools/import.cjs ../in-veritas`. Keep the rigs in this repository when importing. Their coral normals use the existing segment rotations to avoid a second mesh traversal.

For diagnostics, `python3 desktop.py logs` shows recent relevant messages from the Plasma user journal. A successful launch includes the model, canvas dimensions and WebGL status 0.
