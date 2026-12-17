package SportMonksApi

type Lineup struct {
	ID                int64   `json:"id"`
	FixtureID         int64   `json:"fixture_id"`
	SportID           int     `json:"sport_id"`
	TeamID            int64   `json:"team_id"`
	PlayerID          int64   `json:"player_id"`
	PlayerName        string  `json:"player_name"`
	JerseyNumber      int     `json:"jersey_number"`
	PositionID        *int    `json:"position_id"`
	TypeID            int     `json:"type_id"`
	FormationField    *string `json:"formation_field"`
	FormationPosition *int    `json:"formation_position"`
}
