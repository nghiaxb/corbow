#!/usr/bin/env bash
set -eu
d="$(dirname "$0")"
c() { git -c user.name=eval -c user.email=eval@example.com commit -qm "$1"; }
cp -R "$d/files/." .
git init -q
git symbolic-ref HEAD refs/heads/main
git add -A && c "base: checkout"
git checkout -qb feature/checkout-update
cp -R "$d/commit1/." . && git add -A && c "feat: checkout update (shipping, coupons, button, banner, mail)"
