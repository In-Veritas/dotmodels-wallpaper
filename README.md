# Dotmodels Wallpaper

**English** · [Français](README.fr.md) &nbsp; | &nbsp; [Install](#install-on-kde-plasma-6) · [Controls](#controls) · [Restore](#restore-your-wallpaper)

A live wallpaper for **KDE Plasma 6**. Watch a blue whale swim across your desktop, turn it around with your mouse, then let it dissolve into the next model.

![An orca gives way to a humpback whale as the pointer opens and minimises Dolphin on the Plasma desktop](docs/swimmers.gif)

[Watch all six models at 60 fps](https://gabrielverite.com/assets/images/projects/dotmodels-wallpaper.mp4) · 30 seconds

*The preview combines the wallpaper renderer with a simulated Plasma desktop. It speeds up the five-minute interval between models. The wallpaper leaves your shortcuts, windows and panel alone.*

I built the first of these point clouds for [Dotmodels](https://github.com/In-Veritas/dotmodels) and put them on [my website](https://gabrielverite.com). This version leaves just the models and a few drifting particles. Everything runs locally, including the 3D animation.

## Install on KDE Plasma 6

You need Python 3, the Qt 6 D-Bus command line tool, Qt WebEngine for QML, the Plasma task manager and a graphics driver with WebGL 2 support. Tested on Plasma 6.6.7 under Wayland with Intel graphics.

### Single-file installer

[Download dotmodels-wallpaper.pyz](https://github.com/In-Veritas/dotmodels-wallpaper/releases/latest/download/dotmodels-wallpaper.pyz). In a terminal, open the folder where you saved it and run

```sh
python3 dotmodels-wallpaper.pyz
```

Choose **Install or update** in the KDE dialog or press **1** in the terminal if KDialog is unavailable. Use your regular desktop account. No extraction, Git checkout or administrator access is required. Keep this file to restore the previous wallpaper later.

### From source

Run these commands in a terminal in your Plasma session.

```sh
git clone https://github.com/In-Veritas/dotmodels-wallpaper.git
cd dotmodels-wallpaper
python3 desktop.py status
python3 desktop.py install
```

If you prefer, [download the ZIP](https://github.com/In-Veritas/dotmodels-wallpaper/archive/refs/heads/main.zip), extract it and run the two Python commands inside the extracted folder.

The installer saves your previous wallpaper and activates Dotmodels on every connected screen in the current activity. It installs only for your user. You can run it again after connecting another monitor. All models are included, so there's nothing to build.

**Try it first.** Open [`package/contents/web/index.html`](package/contents/web/index.html) from your local copy in a WebGL 2 browser. Keep the surrounding files together. No server is required.

## Controls

Use an empty area of the desktop. Holding Shift leaves ordinary desktop gestures available to Plasma.

| Action | Plasma | Browser |
| --- | --- | --- |
| Rotate | Shift + left drag | Left drag |
| Zoom | Shift + scroll | Scroll |
| Reset the camera | Shift + double-click | Double-click |

Each model starts with a fresh camera. The automatic framing accounts for the full movement, including a pike's lunge or the arc of a whale's tail. Manual zoom lets you move in closer.

## From reefs to proteins

![A terminal closes to reveal a torch coral. A mouse drag turns insulin, then a colony of Xenia pulses behind the file manager.](docs/detail.gif)

*Dragon Soul torch coral → insulin → pulsing Xenia.*

The collection includes **17 scenes**. Each round plays them all in a shuffled order. The screens share a clock, so they stay in sync even after a pause.

- **Marine mammals** · Blue whale, southern right whale, humpback whale, vaquita and orca.
- **Fish** · Whale shark, northern pike, a pair of Darwin clownfish and a group of adult and juvenile emperor angelfish.
- **Corals** · Dragon Soul torch coral, pulsing Xenia and Mediterranean red coral.
- **Proteins** · Insulin [1MSO](https://www.rcsb.org/structure/1MSO), human myoglobin variant [3RGK](https://www.rcsb.org/structure/3RGK), sperm whale myoglobin [1A6M](https://www.rcsb.org/structure/1A6M), Rift Valley fever virus nucleoprotein [3LYF](https://www.rcsb.org/structure/3LYF) and Hantaan virus Gn ectodomain [5OPG](https://www.rcsb.org/structure/5OPG).

The protein coordinates come from the Protein Data Bank. Their motion is an artistic interpretation of flexibility. It should not be used as molecular dynamics data.

## Performance

The renderer draws one model per screen, targets **30 FPS** and limits each canvas to about 2.07 megapixels. The model fades over the final six seconds of its slot. A wave of points then draws the next one.

Playback continues behind maximized and full-screen windows, which is useful with a transparent terminal. To save power, set `pauseWhenCovered` to `true` in [wallpaper.js](package/contents/web/wallpaper.js) and run the installer again. When a screen becomes visible, it picks up the current model.

## Restore your wallpaper

Open the installer again and choose **Restore previous wallpaper**, or run

```sh
python3 dotmodels-wallpaper.pyz restore
```

From source, use `python3 desktop.py restore`.

This restores the previous wallpaper on active desktops still using Dotmodels. It leaves the plugin installed and respects any wallpaper you chose manually in the meantime.

<details>
<summary>Backups and troubleshooting</summary>

The default backup directory is `~/.local/state/dotmodels-wallpaper/`. It holds the previous plugin IDs, the initial Plasma configuration and earlier plugin versions. Keep this folder private. The installer respects XDG directory settings.

- Run `python3 desktop.py logs` to inspect recent Plasma messages. A successful launch shows the model, canvas size and `WebGL2 0`.
- If Qt WebEngine is missing on Debian or Ubuntu, check for `qml6-module-qtwebengine`.
- If Shift gestures do nothing, check for conflicting desktop shortcuts.

</details>

<details>
<summary>Tests and distribution packages</summary>

From a source checkout, use Node.js 22 or newer for geometry tests. Graphical checks require PyQt6 with Qt Quick and Qt Test.

```sh
node tests/geometry.cjs
python3 -m unittest discover tests
python3 desktop.py probe test
python3 desktop.py probe test-pause
python3 desktop.py probe gallery
python3 tools/pack.py
```

The gallery writes to `.work/`. The packer creates the single-file installer, a Plasma archive and a portable web ZIP in `build/`. Other desktop hosts need local HTML, WebGL 2 and gzip decompression streams. Input and visibility detection depend on the host.

To rebuild the included assets from a local In:Veritas checkout, run `node tools/import.cjs ../in-veritas`. Keep the animation rigs from this repository.

</details>
