#!/usr/bin/env bash
set -eu
d="$(dirname "$0")"
c() { git -c user.name=eval -c user.email=eval@example.com commit -qm "$1"; }
cp -R "$d/files/." .
git init -q
git symbolic-ref HEAD refs/heads/main
git add -A && c "base: cart totals"
git checkout -qb feature/coupons
cp -R "$d/commit1/." . && git add -A && c "feat: apply coupons to the cart total"
cp -R "$d/uncommitted/." .
