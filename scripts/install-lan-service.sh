#!/bin/zsh
set -euo pipefail
PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
NODE_BIN="$(command -v node || true)"
if [[ -z "$NODE_BIN" ]]; then
  echo "未找到 node，请先安装 Node.js 20+。" >&2
  exit 1
fi
SUPPORT_DIR="$HOME/Library/Application Support/ZNeeStudio"
LOG_DIR="$HOME/Library/Logs/ZNeeStudio"
PLIST="$HOME/Library/LaunchAgents/com.znee.studio.plist"
mkdir -p "$SUPPORT_DIR" "$LOG_DIR" "$HOME/Library/LaunchAgents"
cat > "$SUPPORT_DIR/lan-server.sh" <<RUNNER
#!/bin/zsh
set -euo pipefail
cd '$PROJECT_DIR'
export PORT=4318
export BIND_HOST=0.0.0.0
exec '$NODE_BIN' server.js
RUNNER
chmod +x "$SUPPORT_DIR/lan-server.sh"
cat > "$PLIST" <<PLISTEOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>com.znee.studio</string>
  <key>ProgramArguments</key>
  <array><string>/bin/zsh</string><string>$SUPPORT_DIR/lan-server.sh</string></array>
  <key>WorkingDirectory</key><string>$SUPPORT_DIR</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
    <key>PORT</key><string>4318</string>
    <key>BIND_HOST</key><string>0.0.0.0</string>
  </dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>10</integer>
  <key>StandardOutPath</key><string>$LOG_DIR/server-stdout.log</string>
  <key>StandardErrorPath</key><string>$LOG_DIR/server-stderr.log</string>
</dict>
</plist>
PLISTEOF
launchctl bootout "gui/$(id -u)/com.znee.studio" 2>/dev/null || true
launchctl bootout "gui/$(id -u)/com.znee.studio.local" 2>/dev/null || true
rm -f "$HOME/Library/LaunchAgents/com.znee.studio.local.plist"
sleep 1

# 重新开启 Wi-Fi；如果系统要求授权而失败，保留当前状态并继续启动服务。
if [[ "$(networksetup -getairportpower en1 2>/dev/null || true)" == *"Off"* ]]; then
  networksetup -setairportpower en1 on 2>/dev/null || true
  sleep 6
fi

# 清理之前由 npm start 或旧双击脚本遗留的重复 Node 实例。
for pid in $(lsof -tiTCP:4318 -sTCP:LISTEN 2>/dev/null || true); do
  cwd="$(lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p' | head -n 1)"
  command="$(ps -p "$pid" -o command= 2>/dev/null || true)"
  if [[ "$cwd" == "$PROJECT_DIR" && "$command" == *"server.js"* ]]; then
    kill "$pid" 2>/dev/null || true
  fi
done
sleep 1

if ! launchctl bootstrap "gui/$(id -u)" "$PLIST" 2>/dev/null; then
  sleep 2
  launchctl bootstrap "gui/$(id -u)" "$PLIST"
fi
sleep 2
echo "LAN service installed: $PLIST"
launchctl print "gui/$(id -u)/com.znee.studio" | sed -n '1,35p'
echo
"$PROJECT_DIR/scripts/show-lan-addresses.sh" --check
