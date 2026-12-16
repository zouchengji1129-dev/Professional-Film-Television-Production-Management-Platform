#!/bin/zsh
set -e
cd "$(dirname "$0")"

if launchctl print system/com.znee.studio.boot >/dev/null 2>&1 && curl -fsS --max-time 2 http://127.0.0.1:4318/api/health >/dev/null 2>&1; then
  open http://127.0.0.1:4318
  exit 0
fi

printf '\n正在安装/启动 ZNee 系统级开机服务...\n\n'
cp "$PWD/scripts/install-boot-service.sh" /private/tmp/znee-install-boot-service.sh
chmod 755 /private/tmp/znee-install-boot-service.sh
osascript -e 'do shell script "/bin/zsh /private/tmp/znee-install-boot-service.sh" with administrator privileges'
./scripts/show-lan-addresses.sh --check
open http://127.0.0.1:4318
