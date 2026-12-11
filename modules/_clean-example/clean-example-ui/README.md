# clean-example-ui

React UI for the clean-example module.

## Docker

From the repository root:

```bash
docker build \
  -f modules/_clean-example/clean-example-ui/dockerfiles/Dockerfile \
  --build-arg VITE_POCKETBASE_URL=https://your-pocketbase.example \
  -t clean-example-ui .
```