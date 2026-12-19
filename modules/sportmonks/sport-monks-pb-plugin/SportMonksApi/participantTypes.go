package SportMonksApi

type Participant struct {
	ID           int             `json:"id"`
	SportID      int             `json:"sport_id"`
	CountryID    int             `json:"country_id"`
	VenueID      int             `json:"venue_id"`
	Gender       string          `json:"gender"`
	Name         string          `json:"name"`
	ShortCode    string          `json:"short_code"`
	ImagePath    string          `json:"image_path"`
	Founded      int             `json:"founded"`
	Type         string          `json:"type"`
	Placeholder  bool            `json:"placeholder"`
	LastPlayedAt string          `json:"last_played_at"`
	Meta         ParticipantMeta `json:"meta"`
}

type ParticipantMeta struct {
	Location string `json:"location"`
	Winner   *bool  `json:"winner"`
	Position int    `json:"position"`
}
