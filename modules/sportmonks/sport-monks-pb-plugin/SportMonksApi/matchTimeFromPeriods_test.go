package SportMonksApi

import "testing"

func TestMatchTimeFromPeriods(t *testing.T) {
	tests := []struct {
		name    string
		periods []Period
		want    string
	}{
		{
			name:    "empty periods",
			periods: nil,
			want:    "",
		},
		{
			name:    "minutes only",
			periods: []Period{{Minutes: 67}},
			want:    "67",
		},
		{
			name:    "minutes with stoppage time",
			periods: []Period{{Minutes: 45, TimeAdded: 3}},
			want:    "45+3",
		},
		{
			name: "uses last period",
			periods: []Period{
				{Minutes: 45, TimeAdded: 2},
				{Minutes: 78, TimeAdded: 0},
			},
			want: "78",
		},
		{
			name: "uses last period with added time",
			periods: []Period{
				{Minutes: 45},
				{Minutes: 90, TimeAdded: 5},
			},
			want: "90+5",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := MatchTimeFromPeriods(tt.periods); got != tt.want {
				t.Errorf("MatchTimeFromPeriods() = %q, want %q", got, tt.want)
			}
		})
	}
}