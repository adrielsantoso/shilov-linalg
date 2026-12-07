# Shilov Puzzles: one entry point for every check. Run `make help`.
SHELL := /bin/bash
.DEFAULT_GOAL := help
SUPABASE_JS := $(shell sed -n "s/.*S.SUPABASE_JS = '\([^']*\)'.*/\1/p" js/cloud.js)
SUPABASE_SRI := $(shell sed -n "s/.*S.SUPABASE_SRI = '\([^']*\)'.*/\1/p" js/cloud.js)

.PHONY: help check test db-check pins sri sri-check serve

help: ## List the targets
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F ':.*## ' '{printf "  %-10s %s\n", $$1, $$2}'

check: test db-check pins sri-check ## Run every check (must pass before a commit)

test: ## Syntax-check the scripts and run the game, sync and site tests
	@for f in js/*.js test/*.js; do node --check "$$f"; done
	node --test test/*.test.js

db-check: ## Apply supabase/schema.sql to a scratch PostgreSQL and try to break its row rules
	supabase/ci/check.sh

pins: ## Every GitHub Action is pinned to a full commit SHA
	@if grep -rnE '^\s*(- )?uses:' .github/workflows | grep -vE 'uses: [^ ]+@[0-9a-f]{40}( |$$)'; then \
	  echo "pin the Actions above to a full commit SHA"; exit 1; fi
	@echo "pins: every Action is pinned to a commit"

sri: ## Print the hash of the Supabase script named in js/cloud.js
	@echo "sha384-$$(curl -sSfL '$(SUPABASE_JS)' | openssl dgst -sha384 -binary | openssl base64 -A)"

sri-check: ## The CDN serves exactly the Supabase script js/cloud.js expects
	@test "$$($(MAKE) -s sri)" = "$(SUPABASE_SRI)" || { echo "the Supabase script's hash changed: check it, then update S.SUPABASE_SRI"; exit 1; }
	@echo "sri-check: the Supabase script matches its hash"

serve: ## Run the game on http://localhost:4410
	python3 -m http.server 4410 --bind 127.0.0.1
