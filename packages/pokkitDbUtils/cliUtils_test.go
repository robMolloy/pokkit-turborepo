package pokkitDbUtils

import (
	"os/exec"
	"strings"
	"sync"
	"testing"
	"time"
)

func collectLines() (func(line string, handlers CommandOutputHandlers), func() []string) {
	var mu sync.Mutex
	var lines []string
	handle := func(line string, _ CommandOutputHandlers) {
		mu.Lock()
		defer mu.Unlock()
		lines = append(lines, line)
	}
	snapshot := func() []string {
		mu.Lock()
		defer mu.Unlock()
		out := make([]string, len(lines))
		copy(out, lines)
		return out
	}
	return handle, snapshot
}

func TestExecuteAndWaitCommandReturnsOnMarkerAndKeepsScanning(t *testing.T) {
	handle, snapshot := collectLines()
	cmd := exec.Command("bash", "-c", `
		echo "boot"
		echo "Server started at http://127.0.0.1:9"
		echo "after-ready"
		sleep 0.4
		echo "after-sleep"
	`)

	start := time.Now()
	err := ExecuteAndWaitCommand(cmd, 2*time.Second, func(line string, handlers CommandOutputHandlers) {
		handle(line, handlers)
		if strings.Contains(line, "Server started at") {
			handlers.DoneWaiting()
		}
	})
	if err != nil {
		t.Fatalf("ExecuteAndWaitCommand returned error: %v", err)
	}
	if elapsed := time.Since(start); elapsed > time.Second {
		t.Fatalf("returned too slowly after ready marker: %v", elapsed)
	}

	joined := strings.Join(snapshot(), "\n")
	if !strings.Contains(joined, "Server started at") {
		t.Fatalf("expected ready marker in output, got %q", joined)
	}

	deadline := time.Now().Add(2 * time.Second)
	for time.Now().Before(deadline) {
		if strings.Contains(strings.Join(snapshot(), "\n"), "after-sleep") {
			return
		}
		time.Sleep(50 * time.Millisecond)
	}
	t.Fatalf("expected logging to continue after return, got %q", strings.Join(snapshot(), "\n"))
}

func TestExecuteAndWaitCommandReadsStderr(t *testing.T) {
	handle, snapshot := collectLines()
	cmd := exec.Command("bash", "-c", `echo "Server started at stderr" >&2`)

	err := ExecuteAndWaitCommand(cmd, 2*time.Second, func(line string, handlers CommandOutputHandlers) {
		handle(line, handlers)
		if strings.Contains(line, "Server started at") {
			handlers.DoneWaiting()
		}
	})
	if err != nil {
		t.Fatalf("ExecuteAndWaitCommand returned error: %v", err)
	}
	if !strings.Contains(strings.Join(snapshot(), "\n"), "Server started at stderr") {
		t.Fatalf("expected stderr marker, got %q", strings.Join(snapshot(), "\n"))
	}
}

func TestExecuteAndWaitCommandTimeout(t *testing.T) {
	cmd := exec.Command("bash", "-c", `sleep 2`)
	err := ExecuteAndWaitCommand(cmd, 200*time.Millisecond, func(string, CommandOutputHandlers) {})
	if err == nil {
		t.Fatal("expected timeout error, got nil")
	}
}

func TestExecuteAndWaitBashCommandExitsWhenOutputEnds(t *testing.T) {
	handle, snapshot := collectLines()
	err := ExecuteAndWaitBashCommand(`echo hello`, handle)
	if err != nil {
		t.Fatalf("ExecuteAndWaitBashCommand returned error: %v", err)
	}
	if got := strings.Join(snapshot(), "\n"); got != "hello" {
		t.Fatalf("output = %q, want %q", got, "hello")
	}
}
