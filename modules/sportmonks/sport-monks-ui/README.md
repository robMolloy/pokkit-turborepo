# sport-monks-ui

React UI for the sportmonks module.

## Docker

From the repository root:

```bash
docker build \
  -f modules/sportmonks/sport-monks-ui/dockerfiles/Dockerfile \
  --build-arg VITE_POCKETBASE_URL=https://your-pocketbase.example \
  -t sport-monks-ui .
```