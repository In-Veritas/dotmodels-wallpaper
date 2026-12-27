# Dotmodels Wallpaper

* Keep the renderer offline. No telemetry, user credentials or personal configuration in the repository.
* The source of the installed plugin is package/. Use desktop.py for local installation after consent. Never overwrite the entire Plasma configuration from a saved copy.
* The website checkout is optional. Only tools/import.cjs needs it. Compressed geometry is committed so an install needs no JavaScript build tooling.
* Run node tests/geometry.cjs and python3 -m unittest discover tests before shipping. On a Plasma test machine, desktop.py probe test exercises drag, zoom, pause and a simulated five-minute transition. See the README for packaging.
