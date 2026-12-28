"""Optional, self-contained graphical QA in a temporary window."""
def probe(root,args):
    from PyQt6.QtCore import QUrl, QTimer, Qt, QPoint, QPointF, qInstallMessageHandler
    from PyQt6.QtGui import QGuiApplication, QWheelEvent, QMouseEvent
    from PyQt6.QtQuick import QQuickView
    from PyQt6.QtTest import QTest
    import json
    reports=[]
    loaded=set()

    def record(level,context,message):
        print(message,flush=True)
        if message.startswith('Dotmodels {'):
            reports.append(json.JSONDecoder().raw_decode(message[10:])[0])
        if message.startswith('Dotmodels Ready ') and 'WebGL2 0 ' in message:
            loaded.add(message.split()[2])

    qInstallMessageHandler(record)
    QGuiApplication.setAttribute(Qt.ApplicationAttribute.AA_ShareOpenGLContexts)
    app = QGuiApplication(['Dotmodels'])
    view=QQuickView()
    view.setResizeMode(QQuickView.ResizeMode.SizeRootObjectToView)
    view.resize(960,540)
    view.setSource(QUrl.fromLocalFile(str(root/'tests/Preview.qml')))
    item=view.rootObject()
    if not item:
        raise SystemExit(1)
    work=root/'.work'
    work.mkdir(exist_ok=True)
    ids=json.loads((root/'package/contents/web/catalog.js').read_text().split(' = ')[1].strip().rstrip(';'))
    def gallery(i=0):
        name=ids[i]
        item.setProperty('query','?model='+name+'&still')
        def grab():
            view.grabWindow().save(str(work/(name+'.png')))
            if i+1<len(ids):
                gallery(i+1)
            else:
                app.quit()
        QTimer.singleShot(1300 if 'euph' in name or not i else 680,grab)
    def drag():
        shift=Qt.KeyboardModifier.ShiftModifier
        mouse=Qt.MouseButton.LeftButton
        pos=QPoint(320,270)
        QTest.mousePress(view,mouse,shift,pos)
        for dx in range(10,110,10):
            pt=pos+QPoint(dx,0)
            app.sendEvent(view,QMouseEvent(QMouseEvent.Type.MouseMove,QPointF(pt),QPointF(view.mapToGlobal(pt)),Qt.MouseButton.NoButton,mouse,shift))
            QTest.qWait(15)
        QTest.mouseRelease(view,mouse,shift,pos+QPoint(100,0))
        wheel=QWheelEvent(QPointF(pos),QPointF(view.mapToGlobal(pos)),QPoint(),QPoint(0,120),
            Qt.MouseButton.NoButton,shift,Qt.ScrollPhase.ScrollUpdate,False)
        app.sendEvent(view,wheel)
    view.show()
    if args==['gallery']:
        gallery()
    elif args in (['test'],['test-pause']):
        # Pin the start to the middle of a slot to avoid a real clock
        # boundary during this short test.
        import time
        offset=int(time.time()*1000)%300000-30000
        policy='pauseWhenCovered&' if args==['test-pause'] else ''
        item.setProperty('query','?'+policy+'offset='+str(offset))
        for delay,fn in [(1100,item.stats),(1800,drag),(2600,item.stats),(2700,lambda:item.setProperty('suspended',True)),
                         (3000,item.stats),(3150,item.advance),(3700,item.stats),(3850,lambda:item.setProperty('suspended',False)),
                         (5000,item.stats),(6000,app.quit)]:
            QTimer.singleShot(delay,fn)
    else:
        if args and args[0] in ids:
            item.setProperty('query','?model='+args[0]+'&still')
        QTimer.singleShot(2500,lambda:view.grabWindow().save(str(work/'preview.png')))
        QTimer.singleShot(2650,app.quit)
    app.exec()
    view.setSource(QUrl())
    qInstallMessageHandler(None)
    if args in (['test'],['test-pause']):
        a,b,c,d,e=reports
        print("Measured FPS",round(1000*(b['frames']-a['frames'])/(b['time']-a['time']),1))
        assert b['frames']>a['frames'] and b['yaw']!=0 and b['zoom']>1
        if args==['test-pause']:
            assert not c['playing'] and c['frames']==d['frames']
        else:
            assert c['playing'] and d['frames']>c['frames']
        assert e['playing'] and e['current']==a['current']+1 and e['id']!=a['id']
        assert e['zoom']==1 and e['yaw']==0
    if args==['gallery']:
        assert loaded==set(ids),set(ids)-loaded
