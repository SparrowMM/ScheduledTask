-- Run with osascript. The default is read-only.
on run argv
    set modes to {"status", "always", "desktop", "fullscreen", "never"}
    if (count argv) is 0 then set argv to {"status"}
    if (count argv) is not 1 or item 1 of argv is not in modes then error "Usage: menu-bar.applescript [status|always|desktop|fullscreen|never]"
    set requested to item 1 of argv
    set wasVisible to false
    tell application "System Events"
        if exists process "System Settings" then set wasVisible to visible of process "System Settings"
    end tell
    do shell script "open 'x-apple.systempreferences:com.apple.ControlCenter-Settings.extension'"
    try
        set resultText to my applyMode(requested, modes)
    on error reason number n
        if not wasVisible then my hideSettings()
        error reason number n
    end try
    if not wasVisible then my hideSettings()
    return resultText
end run

on hideSettings()
    try
        tell application "System Events"
            if name of front window of process "System Settings" is in {"菜单栏", "Menu Bar"} then set visible of process "System Settings" to false
        end tell
    end try
end hideSettings

on applyMode(requested, modes)
    tell application "System Events"
        repeat 40 times
            tell process "System Settings"
                if exists window "菜单栏" then
                    set paneName to "菜单栏"
                    set controlName to "自动隐藏和显示菜单栏"
                    set labels to {"", "始终", "仅在桌面视图下", "仅在全屏幕视图下", "永不"}
                else if exists window "Menu Bar" then
                    set paneName to "Menu Bar"
                    set controlName to "Automatically hide and show the menu bar"
                    set labels to {"", "Always", "On Desktop Only", "In Full Screen Only", "Never"}
                else
                    set paneName to ""
                end if
                if paneName is not "" then
                    set selector to a reference to pop up button controlName of group 1 of scroll area 1 of group 1 of group 3 of splitter group 1 of group 1 of window paneName of process "System Settings" of application "System Events"
                    if exists selector then exit repeat
                end if
            end tell
            delay 0.2
        end repeat
        if paneName is "" then error "Menu Bar pane unavailable"
        if not (exists selector) then error "Menu Bar auto-hide control unavailable"
        set previous to value of selector
        if previous is missing value or previous is "" then error "Cannot read current menu bar mode"
        if requested is "status" then return previous
        repeat with i from 2 to count modes
            if item i of modes is requested then set targetLabel to item i of labels
        end repeat
        if previous is targetLabel then return previous & " (unchanged)"
        click selector
        repeat 15 times
            if exists menu item targetLabel of menu 1 of selector then exit repeat
            delay 0.1
        end repeat
        if not (exists menu item targetLabel of menu 1 of selector) then
            if exists menu 1 of selector then perform action "AXCancel" of menu 1 of selector
            error "Option unavailable: " & targetLabel & ". Original: " & previous
        end if
        click menu item targetLabel of menu 1 of selector
        repeat 20 times
            delay 0.1
            if value of selector is targetLabel then return previous & " → " & (value of selector)
        end repeat
        error "Could not verify " & targetLabel & ". Original: " & previous & ". Current: " & (value of selector)
    end tell
end applyMode
