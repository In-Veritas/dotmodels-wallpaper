import QtQuick
import QtWebEngine

Rectangle {
    id: scene
    property string query: ""
    property bool paused: false
    property bool loaded: false
    property bool desktopInput: false
    color: "black"
    function send(js) {
        if (loaded) web.runJavaScript("if(window.Ocean && Ocean.stats) {" + js + "}")
    }
    function sync() { send("Ocean.covered(" + paused + ")") }
    onPausedChanged: sync()
    WebEngineView {
        id: web
        anchors.fill: parent
        enabled: false
        backgroundColor: "black"
        profile: WebEngineProfile { offTheRecord: true }
        settings.localContentCanAccessFileUrls: true
        settings.localContentCanAccessRemoteUrls: false
        settings.webGLEnabled: true
        settings.focusOnNavigationEnabled: false
        settings.javascriptCanOpenWindows: false
        audioMuted: true
        url: Qt.resolvedUrl("../web/index.html") + scene.query
        onLoadingChanged: function(info) {
            scene.loaded = info.status === WebEngineView.LoadSucceededStatus
            if (scene.loaded) scene.sync()
            if (info.status === WebEngineView.LoadFailedStatus)
                console.warn("Dotmodels load failed", info.errorString)
        }
        onJavaScriptConsoleMessage: function(level, message, lineNumber, sourceID) {
            console.info("Dotmodels", message, sourceID, lineNumber)
        }
    }

    // Only the desktop QQuickWindow receives these gestures. Leave normal
    // clicks, selection, scrolling and context menus to Plasma.
    DragHandler {
        id: drag
        parent: scene.desktopInput && scene.Window.window ? scene.Window.window.contentItem : scene
        target: null
        acceptedModifiers: Qt.ShiftModifier
        acceptedButtons: Qt.LeftButton
        property vector2d previous
        onActiveChanged: previous = activeTranslation
        onActiveTranslationChanged: {
            const delta = activeTranslation.minus(previous)
            previous = activeTranslation
            if (active) scene.send("Ocean.move(" + delta.x + "," + delta.y + ",0)")
        }
    }
    WheelHandler {
        parent: drag.parent
        target: null
        acceptedModifiers: Qt.ShiftModifier
        acceptedDevices: PointerDevice.Mouse | PointerDevice.TouchPad
        onWheel: function(e) {
            const delta = e.angleDelta.y || e.angleDelta.x
            scene.send("Ocean.move(0,0," + delta + ")")
        }
    }
    TapHandler {
        parent: drag.parent
        acceptedModifiers: Qt.ShiftModifier
        onDoubleTapped: scene.send("Ocean.reset()")
    }
}
