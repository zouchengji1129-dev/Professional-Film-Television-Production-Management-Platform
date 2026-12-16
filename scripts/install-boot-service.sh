#!/bin/zsh
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
NODE_BIN="${NODE_BIN:-$(command -v node || true)}"
SERVICE_USER="${ZNEE_SERVICE_USER:-$(stat -f '%Su' /dev/console 2>/dev/null || true)}"
if [[ -z "$SERVICE_USER" || "$SERVICE_USER" == "root" ]]; then
  SERVICE_USER="${SUDO_USER:-$(id -un)}"
fi
SERVICE_GROUP="$(id -gn "$SERVICE_USER")"
SERVICE_UID="$(id -u "$SERVICE_USER")"
SERVICE_HOME="$(dscl . -read "/Users/$SERVICE_USER" NFSHomeDirectory 2>/dev/null | awk '{print $2}')"
LOG_DIR="$SERVICE_HOME/Library/Logs/ZNeeStudio"
PLIST="/Library/LaunchDaemons/com.znee.studio.boot.plist"
LABEL="com.znee.studio.boot"

if [[ "$(id -u)" -ne 0 ]]; then
  echo "请使用管理员权限运行：sudo $0" >&2
  exit 1
fi
if [[ -z "$NODE_BIN" || ! -x "$NODE_BIN" ]]; then
  echo "找不到 Node.js，请先安装 Node.js 20+。" >&2
  exit 1
fi
if [[ ! -f "$PROJECT_DIR/server.js" ]]; then
  echo "找不到项目：$PROJECT_DIR" >&2
  exit 1
fi
if [[ -z "$SERVICE_HOME" ]]; then
  echo "无法确定服务用户目录：$SERVICE_USER" >&2
  exit 1
fi

mkdir -p "$LOG_DIR" /Library/LaunchDaemons
chown -R "$SERVICE_USER:$SERVICE_GROUP" "$LOG_DIR"

launchctl bootout "gui/$SERVICE_UID/com.znee.studio" 2>/dev/null || true
launchctl bootout "gui/$SERVICE_UID/com.znee.studio.local" 2>/dev/null || true

for pid in $(lsof -tiTCP:4318 -sTCP:LISTEN 2>/dev/null || true); do
  cwd="$(lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p' | head -n 1)"
  command="$(ps -p "$pid" -o command= 2>/dev/null || true)"
  if [[ "$cwd" == "$PROJECT_DIR" && "$command" == *"server.js"* ]]; then
    kill "$pid" 2>/dev/null || true
  fi
done

cat > "$PLIST" <<PLISTEOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>UserName</key><string>$SERVICE_USER</string>
  <key>GroupName</key><string>$SERVICE_GROUP</string>
  <key>SessionCreate</key><true/>
  <key>ProgramArguments</key>
  <array>
    <string>$NODE_BIN</string>
    <string>$PROJECT_DIR/server.js</string>
  </array>
  <key>WorkingDirectory</key><string>$PROJECT_DIR</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
    <key>HOME</key><string>$SERVICE_HOME</string>
    <key>USER</key><string>$SERVICE_USER</string>
    <key>LOGNAME</key><string>$SERVICE_USER</string>
    <key>PORT</key><string>4318</string>
    <key>BIND_HOST</key><string>0.0.0.0</string>
  </dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>10</integer>
  <key>StandardOutPath</key><string>$LOG_DIR/server-boot-stdout.log</string>
  <key>StandardErrorPath</key><string>$LOG_DIR/server-boot-stderr.log</string>
</dict>
</plist>
PLISTEOF
chown root:wheel "$PLIST"
chmod 644 "$PLIST"

launchctl bootout "system/$LABEL" 2>/dev/null || true
launchctl bootstrap system "$PLIST"
launchctl enable "system/$LABEL"
sleep 2

echo "开机服务已安装：$PLIST"
launchctl print "system/$LABEL" | sed -n '1,60p'
