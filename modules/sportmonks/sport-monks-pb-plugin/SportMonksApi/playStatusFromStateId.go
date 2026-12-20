package SportMonksApi

// PlayStatusFromStateID maps SportMonks fixture state_id values to sportmonks_match_details.play_status.
func PlayStatusFromStateID(stateID int) string {
	switch stateID {
	case 2, 6, 9, 22, 23:
		return "in play"
	case 3:
		return "HT"
	case 5, 7, 8:
		return "FT"
	default:
		return "not in play"
	}
}