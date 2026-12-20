package SportMonksMatchDetailsHelpers

import (
	"testing"

	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

const sampleMatchDetailsJSON = `{"data":{"id":19424997,"league_id":384,"season_id":25533,"scores":[{"id":17490045,"fixture_id":19424997,"type_id":1525,"participant_id":597,"score":{"goals":3,"participant":"home"},"description":"CURRENT"},{"id":17490044,"fixture_id":19424997,"type_id":1525,"participant_id":708,"score":{"goals":1,"participant":"away"},"description":"CURRENT"}],"participants":[{"id":597,"type":"domestic","meta":{"location":"home"}},{"id":708,"type":"domestic","meta":{"location":"away"}}]}}`

func TestMatchDetailHomeAwayTeamIDsUsesMetaLocation(t *testing.T) {
	resp, err := SportMonksApi.ConvertJsonToMatchDetailsResponse(sampleMatchDetailsJSON)
	if err != nil {
		t.Fatalf("ConvertJsonToMatchDetailsResponse: %v", err)
	}

	homeTeamID, awayTeamID := matchDetailHomeAwayTeamIDs(resp.Data.Participants)
	if homeTeamID != "597" || awayTeamID != "708" {
		t.Fatalf("team IDs: got home=%q away=%q, want home=%q away=%q", homeTeamID, awayTeamID, "597", "708")
	}
}

func TestMatchDetailCurrentScores(t *testing.T) {
	resp, err := SportMonksApi.ConvertJsonToMatchDetailsResponse(sampleMatchDetailsJSON)
	if err != nil {
		t.Fatalf("ConvertJsonToMatchDetailsResponse: %v", err)
	}

	homeScore, awayScore := matchDetailCurrentScores(resp.Data.Scores)
	if homeScore != 3 || awayScore != 1 {
		t.Fatalf("scores: got %d-%d, want 3-1", homeScore, awayScore)
	}
}