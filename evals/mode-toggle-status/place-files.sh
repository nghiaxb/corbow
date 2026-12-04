#!/usr/bin/env bash
set -eu
cp -R "$(dirname "$0")/files/." .
# Its own repo, so the --project override lands here and not on a parent repo.
git init -q
