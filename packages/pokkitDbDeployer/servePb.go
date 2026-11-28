package pokkitDbDeployer

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"github.com/robMolloy/pokkit-turborepo/packages/pokkitDbUtils"
)

type ServePbResult struct {
	Cmd        *exec.Cmd
	DbUrl      string
	DbServeUrl string
}

func ServePb(pbFilePath string, pbPortNumber int, logFilePath string) (*ServePbResult, error) {
	if _, err := os.Stat(pbFilePath); err != nil {
		return nil, fmt.Errorf("servePb: pbFile does not exist: %s", pbFilePath)
	}

	if err := os.MkdirAll(filepath.Dir(logFilePath), 0755); err != nil {
		return nil, fmt.Errorf("failed to os.MkdirAll(filepath.Dir(logFilePath), 0755) in ServePb: %w", err)
	}

	logFile, err := os.OpenFile(logFilePath, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0644)
	if err != nil {
		return nil, fmt.Errorf("failed to os.OpenFile(logFilePath, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0644) in ServePb: %w", err)
	}

	dbServeUrl := fmt.Sprintf("0.0.0.0:%d", pbPortNumber)
	dbUrl := fmt.Sprintf("http://0.0.0.0:%d", pbPortNumber)

	cmd := exec.Command(pbFilePath, "serve", "--http="+dbServeUrl, "--dev")

	var logMu sync.Mutex
	writeLog := func(line string) {
		logMu.Lock()
		defer logMu.Unlock()
		_, _ = fmt.Fprintln(logFile, line)
	}

	var started atomic.Bool
	err = pokkitDbUtils.ExecuteAndWaitCommand(cmd, 30*time.Second, func(line string, handlers pokkitDbUtils.CommandOutputHandlers) {
		writeLog(line)
		if strings.Contains(line, "Server started at") {
			started.Store(true)
			handlers.DoneWaiting()
		}
	})
	if err != nil {
		return nil, fmt.Errorf("failed to ExecuteAndWaitCommand in ServePb: %w", err)
	}
	if !started.Load() {
		return nil, fmt.Errorf("pocketbase exited before server started in ServePb")
	}

	return &ServePbResult{
		Cmd:        cmd,
		DbUrl:      dbUrl,
		DbServeUrl: dbServeUrl,
	}, nil
}
