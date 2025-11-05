# best‑app — Helm Chart & Kubernetes Deployment

## Table of contents

- [Overview](#Overview)
- [Directory Structure](#directory-structure)
- [Prerequisites](#prerequisites)
- [Quickstart](#stepbystep-quickstart)
  - [Build the Docker image](#1-build-the-docker-image-if-needed)
  - [Push the Docker image](#2-optional-push-the-image-to-your-registry)
  - [Install or upgrade the Helm Chart](#3-install-or-upgrade-the-helm-chart)
  - [Configure access via Ingress or port-forward](#4-configure-access-via-ingress-or-portforward)
  - [Verify deployment and components](#5-verify-deployment-and-components)
- [Configuration options](#configuration-options)
- [Security & Hardening Notes](#security--hardening-notes)
- [Cleanup](#cleanup)

## Overview  
This project packages the micro‑service (NodeJS + Redis) into a Helm chart for easy deployment into a Kubernetes environment.  
The Helm chart is named **`best‑app`** and is located under the `charts/` directory.

## Directory Structure  
├── charts/ ← Helm chart directory for `best‑app`

├── src/ ← Application source code (app.js, dependencies, etc)

├── Dockerfile ← Alpine‑based Dockerfile

├── README.md ← (this file)

├── steps‑taken.txt ← Notes and steps from migration

## Prerequisites  
Before you begin, ensure you have the following installed and configured:

- [Helm](https://helm.sh/) v3 or higher  
- A Kubernetes cluster (for local testing you can use [Minikube](https://github.com/kubernetes/minikube))  
- `kubectl` configured to communicate with your cluster  
- (Optional) A Docker registry or locally loaded image for Kubernetes to pull

## Step‑by‑Step Quickstart

### 1. Build the Docker image (if needed)  
If you’re using a local build and loading into Minikube or your registry, run:

```bash
# From project root
docker build -t your.registry/best-app:v1.0.0 -f Dockerfile .

# For Minikube:
minikube image build -t your.registry/best-app:v1.0.0 .
```

### 2. (Optional) Push the image to your registry
`docker push your.registry/best-app:v1.0.0`

### 3. Install or upgrade the Helm chart

`helm upgrade --install best-app charts/best-app`

### 4. Configure access via Ingress or port‑forward

If using Minikube and the built‑in NGINX ingress controller:

`minikube addons enable ingress`

`sudo sh -c "echo \"$(minikube ip) best-app.local\" >> /etc/hosts"`

**Then browse: http://best-app.local**

Alternatively you can port‑forward the service:

`kubectl port-forward svc/best-app-web 8080:80`

Then browse: http://localhost:8080

### 5. Verify deployment and components

```
kubectl get pods
kubectl get svc
kubectl get pvc
kubectl get secrets
kubectl logs deployment/best-app-web
```
Check:
- That the web app pod is in a Running & Ready state
- That the Service best-app-web has endpoints
- That the Redis StatefulSet has a PersistentVolumeClaim
- That Ingress (or Service) is routing traffic to port 80 → container 3000

## Configuration Options

You can override many settings by modifying the values.yaml file in charts/best-app/values.yaml or passing --set flags.
For full list of options see `charts/best-app/values.yaml`.

## Security & Hardening Notes

Container image built using Alpine base and runs as a non‑root user.

Redis is deployed with password authentication via a Kubernetes Secret.

Redis uses a PersistentVolumeClaim for data persistence.

NetworkPolicy restricts access to Redis pods (only your app pods can talk to Redis).

Liveness and readiness probes are enabled for production resilience.

## Cleanup

To uninstall and remove all resources:
```
helm uninstall best-app
kubectl delete pvc -l app=best-app-redis
```
**Note: Deleting the PVC will remove your Redis data. If you want to preserve data between installs, skip deleting the PVC.**

