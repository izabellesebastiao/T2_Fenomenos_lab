VENV := .venv
ARGS ?=

define STEP
@echo ""
@echo "$(1)..."
endef

define SUBSTEP
@echo "  → $(1)..."
endef

define SUCCESS
@echo ""
@printf "\033[32m✓ $(1)\033[0m$(if $(2), — run \033[36m$(2)\033[0m to $(3))\n"
endef

.DEFAULT_GOAL := help

.PHONY: help
help:
	@echo ""
	@echo "  T2 Fenomenos Makefile"
	@echo ""
	@grep -hE '^[a-zA-Z0-9_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
		| sort \
		| awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'
	@echo ""

.PHONY: all
all: init dev ## Initialize the environment, then start the server

.PHONY: uv-sync
uv-sync: ## Install Python dependencies
	$(call STEP,Installing Python dependencies)
	@uv sync

.PHONY: init
init: uv-sync ## Initialize the development environment
	$(call SUCCESS,Initialization complete,make dev,start the development server)

.PHONY: clean
clean: ## Clear cache and compiled Python files
	$(call STEP,Clearing cache and compiled Python files)
	@find . -not -path './$(VENV)/*' -name '*.pyc' -delete
	@find . -mindepth 1 -not -path './$(VENV)/*' -name '__pycache__' -type d \
		-exec rm -rf {} + 2>/dev/null || true

.PHONY: dev
dev: ## Start the Streamlit development server
	@uv run streamlit run main.py

.PHONY: run
run: dev ## Start the Streamlit development server

.PHONY: format
format: ## Format Python code with Ruff
	$(call STEP,Formatting Python code with Ruff)
	@uv run ruff format .
	$(call SUCCESS,Code formatted)
