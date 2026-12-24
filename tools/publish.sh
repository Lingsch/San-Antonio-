#!/bin/sh
# Put your commits on top of everybody else's and publish them. Never forces. Run from anywhere in the repository, after your own tests pass.
#   sh tools/publish.sh "what is new"        (commits everything in your folders first; leave the text out if you have committed already)
cd "$(git rev-parse --show-toplevel)" || exit 1
[ -n "$1" ] && { git add -A && git commit -qm "$1"; }
[ "$(git rev-parse --is-shallow-repository)" = true ] && git fetch -q --unshallow origin
for i in 1 2 3 4 5; do
  git fetch -q origin main gh-pages && { git merge-base --is-ancestor origin/main HEAD || git rebase -q origin/main; } || { git rebase --abort 2>/dev/null; echo "Somebody else changed the same lines. Sort it out by hand: git rebase origin/main"; exit 1; }
  # what everybody's work together looks like (a warning only: tell whose it is in docs/requests.md, or put it right)
  [ $i = 1 ] && node tools/check.mjs | grep -v ' 0 problems'
  # the list of files with their versions, for sw.js
  node tools/list.mjs >/dev/null && git add files.json && { git diff --cached --quiet || git commit -qm "File list"; }
  if git push -q origin HEAD:main; then git push -q origin HEAD:gh-pages || { git fetch -q origin gh-pages; git merge-base --is-ancestor origin/gh-pages HEAD && git push -q origin HEAD:gh-pages || echo "main is up, gh-pages has something else on it"; }; echo "published $(git rev-parse --short HEAD)"; exit 0; fi
  sleep $((i * 2))
done
echo "could not push"; exit 1
