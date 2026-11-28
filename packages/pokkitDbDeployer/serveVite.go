package pokkitDbDeployer

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"github.com/robMolloy/pokkit-turborepo/packages/pokkitDbUtils"
)

type ServeViteResult struct {
	Cmd *exec.Cmd
}

func ServeVite(distParentDirPath string, portNumber int, logFilePath string) (*ServeViteResult, error) {
	if _, err := os.Stat(distParentDirPath); err != nil {
		return nil, fmt.Errorf("serveVite: file does not exist: %s", distParentDirPath)
	}

	if err := os.MkdirAll(filepath.Dir(logFilePath), 0755); err != nil {
		return nil, fmt.Errorf("failed to os.MkdirAll(filepath.Dir(logFilePath), 0755) in ServeVite: %w", err)
	}

	logFile, err := os.OpenFile(logFilePath, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0644)
	if err != nil {
		return nil, fmt.Errorf("failed to os.OpenFile(logFilePath, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0644) in ServeVite: %w", err)
	}

	cmd := exec.Command("npx vite preview " + distParentDirPath + " --port " + strconv.Itoa(portNumber) + " --host")

	var logMu sync.Mutex
	writeLog := func(line string) {
		logMu.Lock()
		defer logMu.Unlock()
		_, _ = fmt.Fprintln(logFile, line)
	}

	var started atomic.Bool
	err = pokkitDbUtils.ExecuteAndWaitCommand(cmd, 30*time.Second, func(line string, handlers pokkitDbUtils.CommandOutputHandlers) {
		writeLog(line)
		if strings.Contains(line, "http://localhost:") {
			started.Store(true)
			handlers.DoneWaiting()
		}
	})
	if err != nil {
		return nil, fmt.Errorf("failed to ExecuteAndWaitCommand in ServeVite: %w", err)
	}
	if !started.Load() {
		return nil, fmt.Errorf("vite serve command exited before it started")
	}

	return &ServeViteResult{
		Cmd: cmd,
	}, nil
}
