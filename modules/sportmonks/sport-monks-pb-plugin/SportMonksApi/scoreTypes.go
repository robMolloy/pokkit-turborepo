package SportMonksApi

type Score struct {
	ID            int64       `json:"id"`
	FixtureID     int64       `json:"fixture_id"`
	TypeID        int         `json:"type_id"`
	ParticipantID int64       `json:"participant_id"`
	Description   string      `json:"description"`
	Score         ScoreDetail `json:"score"`
}

type ScoreDetail struct {
	Goals       int    `json:"goals"`
	Participant string `json:"participant"` // "home" or "away"
}
