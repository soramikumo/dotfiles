# ── secrets (gitignore 対象。mac/secrets.env.example を参照) ──────────────────
[ -f "$HOME/.config/secrets.env" ] && source "$HOME/.config/secrets.env"

# ── runtimes: node / python / go は mise に一本化 ─────────────────────────────
command -v mise >/dev/null 2>&1 && eval "$(mise activate zsh)"

# SDKMAN (Java など mise 管理外のランタイム用)
export SDKMAN_DIR="$HOME/.sdkman"
[[ -s "$HOME/.sdkman/bin/sdkman-init.sh" ]] && source "$HOME/.sdkman/bin/sdkman-init.sh"

# ── shell UX ─────────────────────────────────────────────────────────────────
eval "$(zoxide init zsh)"
eval "$(starship init zsh)"
source /opt/homebrew/share/zsh-autosuggestions/zsh-autosuggestions.zsh

# WezTerm: カレントディレクトリを OSC 7 で通知
function _wezterm_notify_cwd() {
  printf '\e]7;file://%s%s\e\\' "$(hostname)" "${PWD}"
  printf '\e]2;%s\e\\' "${PWD##*/}"
}
autoload -Uz add-zsh-hook
add-zsh-hook chpwd _wezterm_notify_cwd
add-zsh-hook precmd _wezterm_notify_cwd
_wezterm_notify_cwd

# agmsg Codex monitor shim — must come after mise activation so it wins on PATH
export PATH="$HOME/.agents/bin:$PATH"

# ── Orca ─────────────────────────────────────────────────────────────────────
# `orca .` / `orca <dir>` → そのディレクトリを Orca に登録して開き、
# 対応する worktree にターミナルタブを作って前面化する。
# それ以外の引数は本物の CLI にそのまま渡す。
# 必要: jq
orca() {
  # $commands は PATH のコマンドだけを引くので、この関数自身を拾わない。
  # Settings → "Enable Orca CLI" 済みならそちらが、未実行ならアプリ内蔵のものが使われる。
  local bin=${commands[orca]:-/Applications/Orca.app/Contents/Resources/bin/orca}

  if [[ $# -eq 1 && ( $1 == . || $1 == .. || $1 == */* || $1 == ~* ) && -d $1 ]]; then
    local dir=${1:A} wt
    "$bin" open >/dev/null || return

    # cwd → worktree 解決。サブディレクトリを渡しても囲っている worktree が返る
    wt=$(cd -q -- "$dir" && "$bin" worktree current --json 2>/dev/null | jq -r '.result.worktree.id // empty')

    if [[ -z $wt ]]; then
      # git 管理外（リモートなし・git init 前・複数リポの親）は folder として登録する
      local kind=folder
      git -C "$dir" rev-parse --is-inside-work-tree &>/dev/null && kind=git
      "$bin" repo add --path "$dir" --kind "$kind" >/dev/null || return
      wt=$(cd -q -- "$dir" && "$bin" worktree current --json 2>/dev/null | jq -r '.result.worktree.id // empty')
    fi

    if [[ -z $wt ]]; then
      print -u2 "orca: $dir に対応する worktree を解決できなかった"
      return 1
    fi

    # path: ではなく id: を使う。サブディレクトリを渡された場合 path: は解決できない
    "$bin" terminal create --worktree "id:$wt" --focus
    return
  fi

  "$bin" "$@"
}
# The following lines have been added by Docker Desktop to enable Docker CLI completions.
fpath=(/Users/soramikumo/.docker/completions $fpath)
autoload -Uz compinit
(( ${+_comps[docker]} )) || compinit
# End of Docker CLI completions

# ── Google Cloud CLI（公式アーカイブ版） ───────────────────────────────────────
# Homebrew の python@3.13/3.14 は macOS 26.1 で pyexpat が壊れているため mise の Python を使う
if [ -x "$HOME/.local/share/mise/installs/python/3.13.16/bin/python3" ]; then
  export CLOUDSDK_PYTHON="$HOME/.local/share/mise/installs/python/3.13.16/bin/python3"
fi
[ -f "$HOME/google-cloud-sdk/path.zsh.inc" ] && source "$HOME/google-cloud-sdk/path.zsh.inc"
[ -f "$HOME/google-cloud-sdk/completion.zsh.inc" ] && source "$HOME/google-cloud-sdk/completion.zsh.inc"

# ── nosleep ──────────────────────────────────────────────────────────────────
# nosleep [30m|2h]（省略時2h）: その時間だけ蓋を閉じても眠らない（pmset disablesleep 1）。
# 時間切れ・Ctrl-C・ターミナルを閉じると戻る。時間切れのとき蓋が閉じていればすぐ眠らせる。
# sudoersは変えず、毎回パスワードを打つ。kill -9などで落ちたら sudo pmset -a disablesleep 0 で戻す。
nosleep() {
  local d=${1:-2h} sec
  case $d in
    <->h) sec=$(( ${d%h} * 3600 )) ;;
    <->m) sec=$(( ${d%m} * 60 )) ;;
    *) echo "使い方: nosleep [30m|2h]（省略時2h）" >&2; return 1 ;;
  esac
  sudo zsh -c '
    trap "/usr/bin/pmset -a disablesleep 0; echo 戻した; exit" INT TERM HUP
    /usr/bin/pmset -a disablesleep 1 || exit 1
    echo "$(date -v+${1}S +%H:%M)まで眠らない（Ctrl-Cで戻す）"
    sleep $1 & wait $!
    /usr/bin/pmset -a disablesleep 0; echo "時間切れで戻した"
    ioreg -r -k AppleClamshellState -d 1 | grep -q "\"AppleClamshellState\" = Yes" && /usr/bin/pmset sleepnow' _ "$sec"
}

# ── aliases ──────────────────────────────────────────────────────────────────
alias t=terraform
alias k=kubectl

# ── kubernetes ───────────────────────────────────────────────────────────────
# kubectl の Tab 補完（namespace / Pod 名なども補完される）。上の compinit が前提
command -v kubectl >/dev/null 2>&1 && source <(kubectl completion zsh)

# ── このMacだけの設定（会社のパスなど。リポジトリには入れない） ────────────────
if [ -f "$HOME/.zshrc.local" ]; then source "$HOME/.zshrc.local"; fi
