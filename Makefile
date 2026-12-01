.PHONY: help build up down restart logs ps shell deps content typecheck check check-all prod prod-build prod-down clean

COMPOSE := docker compose
PROD_IMAGE := tour-of-python
PROD_PORT ?= 8080

help:
	@echo "Tour of Python dev"
	@echo "  make build           Build the dev image + install client deps"
	@echo "  make up              Start the dev server (http://localhost:3000)"
	@echo "  make down            Stop and remove containers (keeps volumes)"
	@echo "  make restart         down + up"
	@echo "  make logs            Tail logs (Ctrl-C to detach)"
	@echo "  make ps              Show service status"
	@echo "  make shell           Shell into the client container"
	@echo "  make deps            Install/refresh client deps in the container"
	@echo "  make content         Rebuild content JSON after editing content/ or runner/"
	@echo "  make typecheck       Run nuxi typecheck in the container"
	@echo "  make check EX=<folder>  Starter must fail, solution must pass"
	@echo "                       e.g. make check EX=content/challenges/debugging/wont-run"
	@echo "  make check-all       Check every exercise in content/"
	@echo "  make clean           down + remove volumes (wipes node_modules, .nuxt)"
	@echo ""
	@echo "Production (static site served by nginx)"
	@echo "  make prod-build      Build the production image"
	@echo "  make prod            Build and run it on http://localhost:$(PROD_PORT)"
	@echo "  make prod-down       Stop the production container"

build:
	$(COMPOSE) build
	@$(MAKE) deps

# Install deps into the named volume, never the host, whose macOS
# binaries would be wrong for the Linux container. `up` does the same
# automatically when package.json or the lockfile changes.
deps:
	$(COMPOSE) run --rm client sh -c "npm ci && touch node_modules/.installed"

up:
	$(COMPOSE) up -d
	@echo "==> Up: http://localhost:3000 (first start installs deps; see make logs)"

down:
	$(COMPOSE) down

restart: down up

logs:
	$(COMPOSE) logs -f

ps:
	$(COMPOSE) ps

shell:
	$(COMPOSE) exec client sh

content:
	$(COMPOSE) exec client npm run content

typecheck:
	$(COMPOSE) exec client npx nuxi typecheck

# The runner exits non-zero when tests fail, so the starter run is
# expected to fail and the solution run to pass.
check:
	@if [ -z "$(EX)" ]; then \
	  echo "ERROR: pass an exercise folder, e.g. make check EX=content/challenges/debugging/wont-run" >&2; \
	  exit 1; \
	fi
	@echo "==> Starter (should fail)"
	@if $(COMPOSE) run --rm --no-deps -w /app client python3 runner/runner.py $(EX); then \
	  echo "ERROR: starter passed; it should fail" >&2; exit 1; \
	fi
	@echo "==> Solution (should pass)"
	@$(COMPOSE) run --rm --no-deps -w /app client python3 runner/runner.py $(EX) --solution
	@echo "==> OK"

check-all:
	$(COMPOSE) run --rm --no-deps -w /app client python3 runner/check_all.py

clean:
	$(COMPOSE) down -v

prod-build:
	docker build -f client/Dockerfile -t $(PROD_IMAGE) .

prod: prod-build
	-docker rm -f $(PROD_IMAGE) >/dev/null 2>&1
	docker run -d --name $(PROD_IMAGE) -p $(PROD_PORT):80 $(PROD_IMAGE)
	@echo "==> Production build on http://localhost:$(PROD_PORT)"

prod-down:
	-docker rm -f $(PROD_IMAGE)
