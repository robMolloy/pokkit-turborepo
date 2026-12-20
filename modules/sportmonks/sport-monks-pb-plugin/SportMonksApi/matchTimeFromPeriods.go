package SportMonksApi

import "strconv"

// MatchTimeFromPeriods formats display time from the last period: minutes, plus time_added when set.
func MatchTimeFromPeriods(periods []Period) string {
	if len(periods) == 0 {
		return ""
	}
	last := periods[len(periods)-1]
	matchTime := strconv.Itoa(last.Minutes)
	if last.TimeAdded > 0 {
		matchTime += "+" + strconv.Itoa(last.TimeAdded)
	}
	return matchTime
}