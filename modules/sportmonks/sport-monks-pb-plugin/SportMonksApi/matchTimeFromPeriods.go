package SportMonksApi

import "strconv"

// MatchTimeFromPeriods formats display time from the period with the most elapsed minutes.
// When minutes exceed period_length, it shows period_length plus the extra minutes (e.g. "45+3").
func MatchTimeFromPeriods(periods []Period) string {
	if len(periods) == 0 {
		return ""
	}
	last := periods[0]
	for _, p := range periods[1:] {
		if p.Minutes > last.Minutes {
			last = p
		}
	}
	periodFinishes := last.CountsFrom + last.PeriodLength
	if last.Minutes <= periodFinishes {
		return strconv.Itoa(last.Minutes)
	}
	extra := last.Minutes - periodFinishes
	return strconv.Itoa(periodFinishes) + "+" + strconv.Itoa(extra)
}
