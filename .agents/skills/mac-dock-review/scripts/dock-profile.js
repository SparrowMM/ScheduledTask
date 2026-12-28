// Run with osascript -l JavaScript. Only "apply" writes preferences.
ObjC.import('AppKit')

const domain = 'com.apple.dock'
const profile = {
    orientation: 'bottom', autohide: true, tilesize: 44,
    magnification: false, 'show-recents': false
}
const apps = [
    ['com.apple.Notes', '备忘录'],
    ['com.lbyczf.clashwin', 'Clash for Windows']
]

function installedURL(id) {
    const url = $.NSWorkspace.sharedWorkspace.URLForApplicationWithBundleIdentifier(id)
    if (url.isNil() || !$.NSFileManager.defaultManager.fileExistsAtPath(url.path)) return null
    if (ObjC.unwrap($.NSBundle.bundleWithURL(url).bundleIdentifier) !== id) return null
    return ObjC.unwrap(url.absoluteString)
}

function fileData(url) {
    return { _CFURLString: url, _CFURLStringType: 15 }
}

function plan(before) {
    const changes = {}
    const skipped = []
    const current = {}
    // macOS omits some keys when their effective value is the default.
    const fallback = { orientation: 'bottom', magnification: false,
        autohide: null, tilesize: null, 'show-recents': null }
    for (const key of Object.keys(profile)) {
        const value = ObjC.unwrap(before.objectForKey(key))
        current[key] = value === undefined ? fallback[key] : value
        if (current[key] !== profile[key]) changes[key] = $(profile[key])
    }

    const pins = before.objectForKey('persistent-apps')
    const others = before.objectForKey('persistent-others')
    if (pins.isNil() || others.isNil()) throw Error('请在系统设置和 Dock 中核对固定项目，未写入。')
    const tiles = ObjC.deepUnwrap(pins)
    const existing = tiles.map(tile => tile['tile-data'] || {})
    const next = $.NSMutableArray.alloc.init
    for (const [id, label] of apps) {
        const url = installedURL(id)
        const index = existing.findIndex((item, i) =>
            tiles[i]['tile-type'] === 'file-tile' && item['bundle-identifier'] === id)
        if (!url) {
            skipped.push(label)
            // Keep an existing shortcut if Launch Services cannot resolve it.
            if (index >= 0) next.addObject(pins.objectAtIndex(index))
            continue
        }
        if (index >= 0 && (existing[index]['file-data'] || {})._CFURLString === url) {
            next.addObject(pins.objectAtIndex(index))
        } else {
            next.addObject($({ 'tile-type': 'file-tile', 'tile-data': {
                'file-data': fileData(url), 'bundle-identifier': id, 'file-label': label, 'file-type': 41
            }}))
        }
    }
    if (!Number(next.count)) throw Error('未找到可保留的应用，已停止，未清空 Dock。')
    // Keep spacers and non-application items, including unfamiliar tile types.
    tiles.forEach((tile, index) => {
        if (tile['tile-type'] !== 'file-tile' || !existing[index]['bundle-identifier']) {
            next.insertObjectAtIndex(pins.objectAtIndex(index), Math.min(index, Number(next.count)))
        }
    })
    if (!pins.isEqual(next)) changes['persistent-apps'] = next

    const downloads = $.NSFileManager.defaultManager.URLsForDirectoryInDomains(
        $.NSDownloadsDirectory, $.NSUserDomainMask).firstObject
    if (downloads.isNil() || !$.NSFileManager.defaultManager.fileExistsAtPath(downloads.path)) {
        skipped.push('下载')
    } else {
        const url = ObjC.unwrap(downloads.absoluteString)
        const found = ObjC.deepUnwrap(others).some(tile => {
            const data = (tile['tile-data'] || {})['file-data'] || {}
            return (data._CFURLString || '').replace(/\/$/, '') === url.replace(/\/$/, '')
        })
        if (!found) {
            const updated = others.mutableCopy
            updated.addObject($({ 'tile-type': 'directory-tile', 'tile-data': {
                'file-data': fileData(url), 'file-label': '下载', 'file-type': 2
            }}))
            changes['persistent-others'] = updated
        }
    }
    const names = list => ObjC.deepUnwrap(list).map(t => (t['tile-data'] || {})['file-label'] || '?')
    return { changes, report: { current, target: profile, pinned: names(pins), others: names(others),
        targetPins: names(next), skipped, pending: Object.keys(changes) } }
}

function run(argv) {
    const mode = argv.length ? argv[0] : 'status'
    if (argv.length > 1 || !['status', 'apply'].includes(mode)) throw Error('使用 status 或 apply')
    const prefs = $.NSUserDefaults.alloc.initWithSuiteName(domain)
    const read = () => prefs.persistentDomainForName(domain)
    const before = read()
    if (before.isNil()) throw Error('无法读取 Dock 偏好设置。')
    const { changes, report } = plan(before)
    if (mode === 'apply' && report.pending.length) {
        const backup = $.NSTemporaryDirectory().stringByAppendingPathComponent(
            'dock-before-' + ObjC.unwrap($.NSUUID.UUID.UUIDString) + '.plist')
        if (!before.writeToFileAtomically(backup, true)) throw Error('本地备份失败，未写入。')
        console.log('本机备份 ' + ObjC.unwrap(backup))
        if (!before.isEqual(read())) throw Error('Dock 设置已变动，请重新查看。')
        for (const key of report.pending) prefs.setObjectForKey(changes[key], key)
        if (!prefs.synchronize) throw Error('同步失败，请回读并核对备份。')
        const after = plan(read()).report
        if (after.pending.length) throw Error('写入后仍有差异 ' + after.pending.join(', '))
        return JSON.stringify({ changed: report.pending, after })
    }
    return JSON.stringify(report)
}
