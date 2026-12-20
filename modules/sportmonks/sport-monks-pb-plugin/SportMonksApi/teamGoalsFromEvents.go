package SportMonksApi

import (
	"slices"
	"strconv"
	"strings"
)

const EventTypeIDGoal = 14

// TeamGoalsFromEvents builds a comma-separated list of goal scorers for one team from fixture events.
// Each entry is "{player_name} {minute}`" (backtick marks minutes).
func TeamGoalsFromEvents(events []Event, teamParticipantID int) string {
	if teamParticipantID == 0 || len(events) == 0 {
		return ""
	}

	goalEvents := make([]Event, 0)
	for _, event := range events {
		if event.TypeID != EventTypeIDGoal || event.Rescinded || event.ParticipantID != teamParticipantID {
			continue
		}
		goalEvents = append(goalEvents, event)
	}
	if len(goalEvents) == 0 {
		return ""
	}

	slices.SortFunc(goalEvents, func(a, b Event) int {
		if a.SortOrder != b.SortOrder {
			return a.SortOrder - b.SortOrder
		}
		if a.Minute != b.Minute {
			return a.Minute - b.Minute
		}
		return a.ExtraMinute - b.ExtraMinute
	})

	entries := make([]string, 0, len(goalEvents))
	for _, event := range goalEvents {
		minuteStr := strconv.Itoa(event.Minute)
		if event.ExtraMinute > 0 {
			minuteStr = minuteStr + "+" + strconv.Itoa(event.ExtraMinute)
		}
		entries = append(entries, event.PlayerName+" "+minuteStr+"`")
	}
	return strings.Join(entries, ", ")
}