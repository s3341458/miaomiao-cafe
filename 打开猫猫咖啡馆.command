#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
url=http://127.0.0.1:3150
is_ready() {
  curl --max-time 2 -fsS "$url" 2>/dev/null | grep -q 'Kitty Café'
}
if is_ready; then
  open "$url"
  exit 0
fi
if [[ ! -d node_modules ]]; then npm ci; fi
if [[ ! -f .next/BUILD_ID ]] || [[ -n "$(find app game public next.config.ts package-lock.json -newer .next/BUILD_ID -print -quit)" ]]; then
  npm run build
fi
(
  for i in {1..45}; do
    if is_ready; then open "$url"; exit 0; fi
    sleep 1
  done
) &
echo '正在打开猫猫咖啡馆。玩的时候请保留这个窗口，结束后按 Control+C。'
exec npm run start -- -H 127.0.0.1 -p 3150
