package SportMonksApi

import "testing"

func TestTeamGoalsFromEvents(t *testing.T) {
	events := []Event{
		{TypeID: 14, ParticipantID: 1, PlayerName: "Home Scorer", Minute: 10, ExtraMinute: 0},
		{TypeID: 19, ParticipantID: 1, PlayerName: "Not A Goal", Minute: 20},
		{TypeID: 14, ParticipantID: 2, PlayerName: "Away Scorer", Minute: 45, ExtraMinute: 2},
		{TypeID: 14, ParticipantID: 1, PlayerName: "Rescinded", Minute: 88, Rescinded: true},
	}

	if got := TeamGoalsFromEvents(events, "1"); got != "Home Scorer 10" {
		t.Fatalf("home goals: got %q", got)
	}
	if got := TeamGoalsFromEvents(events, "2"); got != "Away Scorer 45+2" {
		t.Fatalf("away goals: got %q", got)
	}
	if got := TeamGoalsFromEvents(events, "99"); got != "" {
		t.Fatalf("unknown team: got %q", got)
	}
}