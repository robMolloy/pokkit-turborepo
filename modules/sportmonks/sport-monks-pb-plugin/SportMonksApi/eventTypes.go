package SportMonksApi

type Event struct {
	ID                int    `json:"id"`
	FixtureID         int    `json:"fixture_id"`
	PeriodID          int    `json:"period_id"`
	DetailedPeriodID  int    `json:"detailed_period_id"`
	ParticipantID     int    `json:"participant_id"`
	TypeID            int    `json:"type_id"`
	SubTypeID         int    `json:"sub_type_id"`
	Section           string `json:"section"`
	PlayerID          int    `json:"player_id"`
	RelatedPlayerID   int    `json:"related_player_id"`
	PlayerName        string `json:"player_name"`
	RelatedPlayerName string `json:"related_player_name"`
	CoachID           int    `json:"coach_id"`
	Result            string `json:"result"`
	Info              string `json:"info"`
	Addition          string `json:"addition"`
	Minute            int    `json:"minute"`
	ExtraMinute       int    `json:"extra_minute"`
	Injured           bool   `json:"injured"`
	OnBench           bool   `json:"on_bench"`
	Rescinded         bool   `json:"rescinded"`
	SortOrder         int    `json:"sort_order"`
}
