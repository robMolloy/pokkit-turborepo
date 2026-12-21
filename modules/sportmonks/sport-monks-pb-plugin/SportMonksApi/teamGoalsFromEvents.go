package SportMonksApi

import (
	"sort"
	"strconv"
	"strings"
)

const EventTypeGoal = 14

// TeamGoalsFromEvents returns a comma-separated list of goal scorers for one side.
// Each entry is "{player_name} {minute}`" (backtick marks minutes; stoppage as e.g. 45+2).
func TeamGoalsFromEvents(events []Event, participantID string) string {
	if participantID == "" {
		return ""
	}
	var goals []Event
	for _, event := range events {
		if event.TypeID != EventTypeGoal {
			continue
		}
		if event.Rescinded {
			continue
		}
		if strconv.Itoa(event.ParticipantID) != participantID {
			continue
		}
		goals = append(goals, event)
	}
	sort.Slice(goals, func(i, j int) bool {
		if goals[i].SortOrder != goals[j].SortOrder {
			return goals[i].SortOrder < goals[j].SortOrder
		}
		if goals[i].Minute != goals[j].Minute {
			return goals[i].Minute < goals[j].Minute
		}
		return goals[i].ExtraMinute < goals[j].ExtraMinute
	})
	parts := make([]string, 0, len(goals))
	for _, event := range goals {
		minuteStr := strconv.Itoa(event.Minute)
		if event.ExtraMinute > 0 {
			minuteStr += "+" + strconv.Itoa(event.ExtraMinute)
		}
		parts = append(parts, event.PlayerName+" "+minuteStr+"`")
	}
	return strings.Join(parts, ", ")
}