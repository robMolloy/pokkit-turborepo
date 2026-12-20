package SportMonksApi

import "strconv"

// MatchTimeFromPeriods formats display time from the last period. When minutes exceed
// period_length, it shows period_length plus the extra minutes (e.g. "45+3").
func MatchTimeFromPeriods(periods []Period) string {
	if len(periods) == 0 {
		return ""
	}
	last := periods[len(periods)-1]
	if last.PeriodLength <= 0 || last.Minutes <= last.PeriodLength {
		return strconv.Itoa(last.Minutes)
	}
	extra := last.Minutes - last.PeriodLength
	return strconv.Itoa(last.PeriodLength) + "+" + strconv.Itoa(extra)
}