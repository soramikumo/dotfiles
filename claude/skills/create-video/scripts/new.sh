#!/bin/bash
# new.sh <作業フォルダ> : 部品と雛形を写し、Pythonの環境を作る（Mac用）
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"; work="${1:?作業フォルダを渡す}"
[ -e "$work" ] && { echo "もうある: $work" >&2; exit 1; }
mkdir -p "$work/scenes" "$work/page"
cp "$here"/kit/{base.css,shared-1-kit.js,shared-2-board.js,score.js,scene-end.js} "$work/scenes/"
cp "$here"/template/{script.py,plan.py} "$work/"
python3 -m venv "$work/.venv"
"$work/.venv/bin/pip" install -q --disable-pip-version-check numpy pillow imageio-ffmpeg
if v=$(curl -s -m 5 http://127.0.0.1:50021/version); then echo "VOICEVOX $v"; else echo "VOICEVOXにつながらない。open -g -a VOICEVOX で起動する" >&2; fi
echo "作業フォルダ: $work"
