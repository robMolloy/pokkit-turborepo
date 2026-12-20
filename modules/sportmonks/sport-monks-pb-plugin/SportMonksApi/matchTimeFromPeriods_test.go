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
			name:    "minutes within period length",
			periods: []Period{{Minutes: 30, PeriodLength: 45}},
			want:    "30",
		},
		{
			name:    "minutes at period length",
			periods: []Period{{Minutes: 45, PeriodLength: 45}},
			want:    "45",
		},
		{
			name:    "minutes beyond period length",
			periods: []Period{{Minutes: 48, PeriodLength: 45}},
			want:    "45+3",
		},
		{
			name:    "no period length shows minutes only",
			periods: []Period{{Minutes: 67}},
			want:    "67",
		},
		{
			name: "uses last period",
			periods: []Period{
				{Minutes: 48, PeriodLength: 45},
				{Minutes: 33, PeriodLength: 45},
			},
			want: "33",
		},
		{
			name: "uses last period with stoppage-style minutes",
			periods: []Period{
				{Minutes: 45, PeriodLength: 45},
				{Minutes: 48, PeriodLength: 45},
			},
			want: "45+3",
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