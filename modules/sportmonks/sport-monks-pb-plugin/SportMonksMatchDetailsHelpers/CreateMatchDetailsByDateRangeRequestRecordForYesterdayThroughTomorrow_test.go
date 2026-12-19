package SportMonksMatchDetailsHelpers

import (
	"testing"
	"time"
)

func TestMatchDetailsByDateRangeRequestWindow(t *testing.T) {
	now := time.Date(2026, 12, 19, 15, 30, 0, 0, time.FixedZone("EST", -5*60*60))

	start, end := MatchDetailsByDateRangeRequestWindow(now)

	wantStart := time.Date(2026, 12, 18, 0, 0, 0, 0, time.UTC)
	wantEnd := time.Date(2026, 12, 20, 23, 59, 59, 999999999, time.UTC)

	if !start.Equal(wantStart) {
		t.Fatalf("start: got %v, want %v", start, wantStart)
	}
	if !end.Equal(wantEnd) {
		t.Fatalf("end: got %v, want %v", end, wantEnd)
	}
}