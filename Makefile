.PHONY: verify install typecheck lint test build

install:
	pnpm install

typecheck:
	pnpm run typecheck

lint:
	pnpm run lint

test:
	pnpm run test

build:
	pnpm run build

verify: typecheck lint test build
	@echo "✔ make verify passed: typecheck, lint/boundaries, unit tests, and build"
