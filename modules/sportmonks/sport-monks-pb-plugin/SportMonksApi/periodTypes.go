package SportMonksApi

type Period struct {
	ID           int    `json:"id"`
	FixtureID    int    `json:"fixture_id"`
	TypeID       int    `json:"type_id"`
	Started      int64  `json:"started"`
	Ended        int64  `json:"ended"`
	CountsFrom   int    `json:"counts_from"`
	Ticking      bool   `json:"ticking"`
	SortOrder    int    `json:"sort_order"`
	Description  string `json:"description"`
	TimeAdded    int    `json:"time_added"`
	PeriodLength int    `json:"period_length"`
	Minutes      int    `json:"minutes"`
	Seconds      int    `json:"seconds"`
	HasTimer     bool   `json:"has_timer"`
}
