#!/bin/zsh
set -euo pipefail

check_mode=0
if [[ "${1:-}" == "--check" ]]; then
  check_mode=1
fi

echo "ZNee Studio 局域网访问地址"
echo "本机：http://127.0.0.1:4318"
failed=0

for entry in "网线|en0" "Wi-Fi|en1"; do
  label="${entry%%|*}"
  device="${entry##*|}"
  ip="$(ifconfig "$device" 2>/dev/null | awk '/inet /{print $2; exit}')"
  if [[ -n "$ip" ]]; then
    url="http://${ip}:4318"
    if (( check_mode )); then
      if curl -fsS --max-time 4 "${url}/api/health" >/dev/null 2>&1; then
        printf '%s：%s  ✓ 可访问\n' "$label" "$url"
      else
        printf '%s：%s  ✗ 不可访问\n' "$label" "$url"
        failed=1
      fi
    else
      printf '%s：%s\n' "$label" "$url"
    fi
  else
    printf '%s：未连接或无 IPv4 地址（%s）\n' "$label" "$device"
  fi
done

host_name="$(scutil --get LocalHostName 2>/dev/null || true)"
if [[ -n "$host_name" ]]; then
  host_url="http://${host_name}.local:4318"
  if (( check_mode )); then
    if curl -fsS --max-time 4 "${host_url}/api/health" >/dev/null 2>&1; then
      echo "主机名：${host_url}  ✓ 可访问"
    else
      echo "主机名：${host_url}  ✗ 不可访问"
      failed=1
    fi
  else
    echo "主机名：${host_url}"
  fi
fi

echo
echo "提示：服务需监听 0.0.0.0:4318，且访问设备需与本机处于同一可信网络。"
exit "$failed"
