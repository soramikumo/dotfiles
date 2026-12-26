# The following lines were added by Docker Desktop to add commands to your PATH.
export PATH="$PATH:/Users/soramikumo/.docker/bin"
# End of Docker Desktop section.

eval "$(/opt/homebrew/bin/brew shellenv)"

# secrets (gitignore 対象。mac/secrets.env.example を参照)
[ -f "$HOME/.config/secrets.env" ] && source "$HOME/.config/secrets.env"
