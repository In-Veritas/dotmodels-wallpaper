import QtQuick
import org.kde.taskmanager 0.1 as Tasks
import org.kde.kwindowsystem 1.0

Item {
    id: watcher
    property rect screenRect
    property bool covered: false
    function check() {
        let hidden = false
        const roles = Tasks.AbstractTasksModel
        for (let i=0; i<tasks.count && !KWindowSystem.showingDesktop; ++i) {
            const key = tasks.index(i,0)
            if (!tasks.data(key,roles.IsWindow) || tasks.data(key,roles.IsMinimized)) continue
            if (tasks.data(key,roles.IsMaximized) || tasks.data(key,roles.IsFullScreen)) {
                hidden = true
                break
            }
        }
        covered = hidden
    }
    Timer { id: debounce; interval: 120; onTriggered: watcher.check() }
    Connections {
        target: KWindowSystem
        function onShowingDesktopChanged() { debounce.restart() }
    }
    Tasks.VirtualDesktopInfo { id: workspace }
    Tasks.ActivityInfo { id: activityInfo }
    Tasks.TasksModel {
        id: tasks
        groupMode: Tasks.TasksModel.GroupDisabled
        filterByScreen: true
        screenGeometry: watcher.screenRect
        filterByVirtualDesktop: true
        virtualDesktop: workspace.currentDesktop
        filterByActivity: true
        activity: activityInfo.currentActivity
        onCountChanged: debounce.restart()
        onDataChanged: debounce.restart()
        onModelReset: debounce.restart()
        onVirtualDesktopChanged: debounce.restart()
        onActivityChanged: debounce.restart()
        onScreenGeometryChanged: debounce.restart()
    }
    Component.onCompleted: debounce.restart()
}
