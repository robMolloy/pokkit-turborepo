# go-helpers-go

Shared Go utilities for the `pokkit-turborepo` monorepo: file I/O and JSON read/write helpers with no PocketBase dependency.

Import path:

```text
github.com/robMolloy/pokkit-turborepo/modules/go-helpers/go-helpers-go
```

## API

| Function | Purpose |
| -------- | ------- |
| `WriteStringToFile` | Write a string to a path (creates parent directories) |
| `FileExists` | Check whether a path exists |
| `WriteDataToFileAsJson` | Marshal a value as indented JSON and write it |
| `ReadJsonFromFile` | Read a JSON object into `map[string]any` |
| `ReadJsonFromFileGeneric` | Read JSON into a caller-chosen type |

See [go-helpers-docs](../go-helpers-docs/docs/go-helpers/index.mdx) for usage examples.