import QtQuick
import "../package/contents/ui"

Item {
    property alias scene: scene
    property alias query: scene.query
    property alias suspended: scene.paused
    Coverage {
        id: coverage
        screenRect: Qt.rect(Screen.virtualX,Screen.virtualY,Screen.width,Screen.height)
        onCoveredChanged: console.info("Dotmodels covered", covered)
    }
    Scene { id: scene; anchors.fill: parent; desktopInput: true }
    function stats() { scene.send("console.info(Ocean.stats())") }
    function advance() { scene.send("const clock=Date.now.bind(Date);Date.now=()=>clock()+300000") }
}
