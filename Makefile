DOCKER ?= docker
DOCKER_CONTEXT ?= homelab
COMPOSE_FILE ?= deploy/docker-compose.yml
ENV_FILE ?= deploy/.env
IMAGE ?= ground-control:local

.PHONY: help build image deploy deploy-down deploy-logs

help:
	@printf '%s\n' \
		'build        Run the Vite production build' \
		'image        Build the deployment image locally' \
		'deploy       Build and start the app on $(DOCKER_CONTEXT)' \
		'deploy-down  Stop the deployed app on $(DOCKER_CONTEXT)' \
		'deploy-logs  Follow deployment logs on $(DOCKER_CONTEXT)'

build:
	npm run build

image:
	$(DOCKER) build -t $(IMAGE) .

deploy:
	$(DOCKER) --context $(DOCKER_CONTEXT) compose --env-file $(ENV_FILE) -f $(COMPOSE_FILE) up -d --build

deploy-down:
	$(DOCKER) --context $(DOCKER_CONTEXT) compose --env-file $(ENV_FILE) -f $(COMPOSE_FILE) down

deploy-logs:
	$(DOCKER) --context $(DOCKER_CONTEXT) compose --env-file $(ENV_FILE) -f $(COMPOSE_FILE) logs -f
