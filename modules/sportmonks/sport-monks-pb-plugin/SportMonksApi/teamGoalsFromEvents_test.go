package SportMonksApi

import "testing"

func TestTeamGoalsFromEvents(t *testing.T) {
	events := []Event{
		{TypeID: 14, ParticipantID: 1, PlayerName: "Alice", Minute: 10, SortOrder: 2},
		{TypeID: 14, ParticipantID: 2, PlayerName: "Bob", Minute: 55, ExtraMinute: 2, SortOrder: 3},
		{TypeID: 18, ParticipantID: 1, PlayerName: "Ignored", Minute: 20, SortOrder: 1},
		{TypeID: 14, ParticipantID: 1, PlayerName: "Carol", Minute: 45, SortOrder: 4, Rescinded: true},
		{TypeID: 14, ParticipantID: 1, PlayerName: "Dan", Minute: 30, SortOrder: 1},
	}

	got := TeamGoalsFromEvents(events, "1")
	want := "Dan 30`, Alice 10`"
	if got != want {
		t.Fatalf("home goals: got %q, want %q", got, want)
	}

	gotAway := TeamGoalsFromEvents(events, "2")
	wantAway := "Bob 55+2`"
	if gotAway != wantAway {
		t.Fatalf("away goals: got %q, want %q", gotAway, wantAway)
	}
}