#!/bin/zsh
set -e
cd "$(dirname "$0")"
printf '\n正在安装 ZNee 系统级开机服务与固定网络...\n'
printf 'macOS 将弹出管理员密码窗口，请允许本次安装。\n\n'
cp "$PWD/scripts/install-boot-service.sh" /private/tmp/znee-install-boot-service.sh
chmod 755 /private/tmp/znee-install-boot-service.sh
osascript -e "do shell script \"/bin/zsh /private/tmp/znee-install-boot-service.sh\" with administrator privileges"
./scripts/show-lan-addresses.sh --check
printf '\n安装完成。以后开机或恢复供电后会自动启动。\n'
read -k 1 '?按任意键关闭此窗口…'
