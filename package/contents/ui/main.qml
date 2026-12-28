import QtQuick
import org.kde.plasma.plasmoid
import "Epoch.js" as Epoch

WallpaperItem {
    id: wallpaper
    Coverage {
        id: windows
        screenRect: wallpaper.parent?.screenGeometry ?? Qt.rect(0,0,wallpaper.width,wallpaper.height)
    }
    Scene {
        anchors.fill: parent
        desktopInput: true
        Component.onCompleted: console.info("Dotmodels desktop",width,height, "covered", paused)
        onPausedChanged: console.debug("Dotmodels covered", paused)
        query: "?offset=" + Epoch.offset
        paused: windows.covered || !visible
    }
}
