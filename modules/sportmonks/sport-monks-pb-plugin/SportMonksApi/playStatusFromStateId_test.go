package SportMonksApi

import "testing"

func TestPlayStatusFromStateID(t *testing.T) {
	tests := []struct {
		stateID int
		want    string
	}{
		{2, "in play"},
		{22, "in play"},
		{6, "in play"},
		{23, "in play"},
		{9, "in play"},
		{3, "HT"},
		{5, "FT"},
		{7, "FT"},
		{8, "FT"},
		{1, "not in play"},
		{4, "not in play"},
		{0, "not in play"},
	}

	for _, tt := range tests {
		if got := PlayStatusFromStateID(tt.stateID); got != tt.want {
			t.Errorf("PlayStatusFromStateID(%d) = %q, want %q", tt.stateID, got, tt.want)
		}
	}
}