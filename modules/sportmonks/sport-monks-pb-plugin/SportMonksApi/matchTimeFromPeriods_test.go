package SportMonksApi

import "testing"

func TestMatchTimeFromPeriods(t *testing.T) {
	t.Parallel()

	tests := []struct {
		name    string
		periods []Period
		want    string
	}{
		{
			name:    "empty",
			periods: nil,
			want:    "",
		},
		{
			name: "uses period with highest minutes not last in slice",
			periods: []Period{
				{Minutes: 90, PeriodLength: 45},
				{Minutes: 67, PeriodLength: 45},
			},
			want: "45+45",
		},
		{
			name: "within period length",
			periods: []Period{
				{Minutes: 12, PeriodLength: 45},
				{Minutes: 38, PeriodLength: 45},
			},
			want: "38",
		},
		{
			name: "stoppage time",
			periods: []Period{
				{Minutes: 48, PeriodLength: 45},
			},
			want: "45+3",
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			t.Parallel()
			if got := MatchTimeFromPeriods(tt.periods); got != tt.want {
				t.Errorf("MatchTimeFromPeriods() = %q, want %q", got, tt.want)
			}
		})
	}
}