package pokkitDbDeployer

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func writeExecutableScript(t *testing.T, body string) string {
	t.Helper()
	path := filepath.Join(t.TempDir(), "fake-pb")
	if err := os.WriteFile(path, []byte(body), 0755); err != nil {
		t.Fatalf("failed to write fake pb script: %v", err)
	}
	return path
}

func TestServePbReturnsOnReadyLineAndKeepsLogging(t *testing.T) {
	pbFilePath := writeExecutableScript(t, `#!/bin/sh
echo "boot"
echo "Server started at http://0.0.0.0:9"
while true; do
  echo "still-running"
  sleep 0.1
done
`)
	logFilePath := filepath.Join(t.TempDir(), "log.txt")

	start := time.Now()
	result, err := ServePb(pbFilePath, 9, logFilePath)
	if err != nil {
		t.Fatalf("ServePb returned error: %v", err)
	}
	if result == nil || result.Cmd == nil || result.Cmd.Process == nil {
		t.Fatal("expected running command in ServePbResult")
	}
	t.Cleanup(func() {
		_ = result.Cmd.Process.Kill()
		_, _ = result.Cmd.Process.Wait()
	})
	if elapsed := time.Since(start); elapsed > 2*time.Second {
		t.Fatalf("ServePb returned too slowly after ready marker: %v", elapsed)
	}

	logBytes, err := os.ReadFile(logFilePath)
	if err != nil {
		t.Fatalf("failed to read log file: %v", err)
	}
	if !strings.Contains(string(logBytes), "Server started at") {
		t.Fatalf("expected ready line in log, got %q", logBytes)
	}

	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) {
		logBytes, err = os.ReadFile(logFilePath)
		if err != nil {
			t.Fatalf("failed to read log file: %v", err)
		}
		if strings.Contains(string(logBytes), "still-running") {
			return
		}
		time.Sleep(50 * time.Millisecond)
	}
	t.Fatalf("expected log to keep growing after ServePb returned, got %q", logBytes)
}

func TestServePbErrorsWhenProcessExitsBeforeReady(t *testing.T) {
	pbFilePath := writeExecutableScript(t, "#!/bin/sh\necho nope\n")
	_, err := ServePb(pbFilePath, 9, filepath.Join(t.TempDir(), "log.txt"))
	if err == nil {
		t.Fatal("ServePb returned nil, want error when ready line is missing")
	}
}
