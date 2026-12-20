package SportMonksApi

import "strconv"

// MatchTimeFromPeriods formats display time from the period with the most elapsed minutes.
// When minutes exceed period_length, it shows period_length plus the extra minutes (e.g. "45+3").
func MatchTimeFromPeriods(periods []Period) string {
	if len(periods) == 0 {
		return ""
	}
	best := periods[0]
	for _, p := range periods[1:] {
		if p.Minutes > best.Minutes {
			best = p
		}
	}
	if best.PeriodLength <= 0 || best.Minutes <= best.PeriodLength {
		return strconv.Itoa(best.Minutes)
	}
	extra := best.Minutes - best.PeriodLength
	return strconv.Itoa(best.PeriodLength) + "+" + strconv.Itoa(extra)
}