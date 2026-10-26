#!/usr/bin/env bash
# 検証/ を Windows の WSL Ubuntu に送り、その中でスクリプトを実行する。
# cmd のクォートと文字コードを避けるため、すべて stdin で渡す。
#
#   wsl-run.sh <slug> <検証ディレクトリ> <実行するスクリプト>   # Mac から（LAN 内のみ）
#   WSL_LOCAL=1 wsl-run.sh ...                                  # Windows 上（Slack bot）から
#
# WSL 側の作業場所は ~/tech-research/<slug>/。出力は標準出力にそのまま返る。
set -euo pipefail
slug=$1; dir=$2; script=$3

payload() {
  echo "mkdir -p ~/tech-research/$slug && cd ~/tech-research/$slug && base64 -d <<'B64' | tar -xzf - || exit 1"
  COPYFILE_DISABLE=1 tar --no-xattrs -C "$dir" -czf - . | base64
  echo "B64"
  sed 's/\r$//' "$script"
}

if [ "${WSL_LOCAL:-}" = 1 ]; then
  payload | wsl -d Ubuntu -- bash -s
else
  payload | ssh -o ConnectTimeout=8 win "wsl -d Ubuntu -- bash -s" 2> >(grep -v '^\*\*' >&2)
fi
