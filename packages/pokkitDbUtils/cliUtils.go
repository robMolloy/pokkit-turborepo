package pokkitDbUtils

import (
	"bufio"
	"fmt"
	"io"
	"log"
	"os/exec"
	"sync"
	"sync/atomic"
	"time"
)

type CommandOutputHandlers struct {
	DoneWaiting func()
	KillProcess func()
}

func ExecuteBashCommand(bashCommand string) error {
	cmd := exec.Command("bash", "-c", bashCommand)
	return cmd.Start()
}

func closeOnce(c chan<- struct{}) func() {
	var once sync.Once
	return func() {
		once.Do(func() {
			close(c)
		})
	}
}

func ExecuteAndWaitBashCommand(
	bashCommand string,
	handleOutputLine func(line string, handlers CommandOutputHandlers),
) error {
	return ExecuteAndWaitCommand(exec.Command("bash", "-c", bashCommand), 0, handleOutputLine)
}

func ExecuteAndWaitCommand(
	cmd *exec.Cmd,
	timeout time.Duration,
	handleOutputLine func(line string, handlers CommandOutputHandlers),
) error {
	stdout, err := cmd.StdoutPipe()
	if err != nil {
		return err
	}
	stderr, err := cmd.StderrPipe()
	if err != nil {
		return err
	}

	if err := cmd.Start(); err != nil {
		return err
	}

	done := make(chan struct{})
	doneWaiting := closeOnce(done)
	killProcess := func() {
		if cmd.Process != nil {
			_ = cmd.Process.Kill()
		}
		doneWaiting()
	}
	handlers := CommandOutputHandlers{
		DoneWaiting: doneWaiting,
		KillProcess: killProcess,
	}

	var timedOut atomic.Bool
	if timeout > 0 {
		go func() {
			timer := time.NewTimer(timeout)
			defer timer.Stop()
			select {
			case <-timer.C:
				timedOut.Store(true)
				killProcess()
			case <-done:
			}
		}()
	}

	go func() {
		var wg sync.WaitGroup
		wg.Add(2)
		go func() {
			defer wg.Done()
			scanCommandOutput(stdout, handleOutputLine, handlers)
		}()
		go func() {
			defer wg.Done()
			scanCommandOutput(stderr, handleOutputLine, handlers)
		}()
		wg.Wait()
		doneWaiting()
		_ = cmd.Wait()
	}()

	<-done
	if timedOut.Load() {
		return fmt.Errorf("timed out waiting for command output")
	}
	return nil
}

func scanCommandOutput(
	r io.Reader,
	handleOutputLine func(line string, handlers CommandOutputHandlers),
	handlers CommandOutputHandlers,
) {
	scanner := bufio.NewScanner(r)
	for scanner.Scan() {
		if handleOutputLine != nil {
			handleOutputLine(scanner.Text(), handlers)
		}
	}
	if err := scanner.Err(); err != nil {
		log.Printf("error returned from bufio.Scanner in scanCommandOutput: %v", err)
	}
}

func KillProcessByPortNumber(portNumber int) error {
	err := ExecuteBashCommand(
		fmt.Sprintf(`kill -15 $(lsof -tiTCP:"%d" -sTCP:LISTEN 2>/dev/null | head -n 1) 2>/dev/null || true`, portNumber),
	)

	if err != nil {
		return fmt.Errorf("error returned from ExecuteBashCommand in KillPocketbaseInstanceByDbPortNumber: %w", err)
	}
	return nil
}
