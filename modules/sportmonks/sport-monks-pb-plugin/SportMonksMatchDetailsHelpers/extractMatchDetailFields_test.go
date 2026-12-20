package SportMonksMatchDetailsHelpers

import (
	"testing"

	"github.com/robMolloy/pokkit-turborepo/modules/sportmonks/sport-monks-pb-plugin/SportMonksApi"
)

func TestExtractMatchDetailFieldsUsesParticipantMetaLocation(t *testing.T) {
	const sample = `{
		"data": {
			"id": 18804545,
			"league_id": 8,
			"season_id": 19735,
			"participants": [
				{
					"id": 109,
					"type": "domestic",
					"meta": { "location": "home" }
				},
				{
					"id": 1,
					"type": "domestic",
					"meta": { "location": "away" }
				}
			],
			"scores": [
				{
					"id": 12813096,
					"fixture_id": 18804545,
					"type_id": 1525,
					"participant_id": 109,
					"score": { "goals": 1, "participant": "home" },
					"description": "CURRENT"
				},
				{
					"id": 12813097,
					"fixture_id": 18804545,
					"type_id": 1525,
					"participant_id": 1,
					"score": { "goals": 2, "participant": "away" },
					"description": "CURRENT"
				}
			]
		}
	}`

	resp, err := SportMonksApi.ConvertJsonToMatchDetailsResponse(sample)
	if err != nil {
		t.Fatalf("ConvertJsonToMatchDetailsResponse: %v", err)
	}

	homeTeamId, awayTeamId, homeScore, awayScore := extractMatchDetailFields(resp.Data)

	if homeTeamId != "109" {
		t.Fatalf("homeTeamId = %q, want 109", homeTeamId)
	}
	if awayTeamId != "1" {
		t.Fatalf("awayTeamId = %q, want 1", awayTeamId)
	}
	if homeScore != 1 || awayScore != 2 {
		t.Fatalf("scores = %d-%d, want 1-2", homeScore, awayScore)
	}
}