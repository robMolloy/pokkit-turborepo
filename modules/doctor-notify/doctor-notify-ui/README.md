# doctor-notify-ui

React UI for the doctor-notify module.

## Docker

From the repository root:

```bash
docker build \
  -f modules/doctor-notify/doctor-notify-ui/dockerfiles/Dockerfile \
  --build-arg VITE_POCKETBASE_URL=https://your-pocketbase.example \
  -t doctor-notify-ui .
```