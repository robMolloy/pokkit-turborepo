package SportMonksApi

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"time"
)

type FetchTeamsBySeasonIdResp TypedRawGeneric[TeamsBySeasonResponse]

func FetchTeamsBySeasonId(apiToken string, seasonId string) (*FetchTeamsBySeasonIdResp, error) {
	base := fmt.Sprintf("https://api.sportmonks.com/v3/football/teams/seasons/%s", seasonId)

	params := url.Values{}
	params.Set("api_token", apiToken)
	params.Set("include", "populate")

	req, err := http.NewRequest(http.MethodGet, base+"?"+params.Encode(), nil)
	if err != nil {
		return nil, fmt.Errorf("error http.NewRequest in FetchTeamsBySeasonId: %w", err)
	}

	client := &http.Client{Timeout: 30 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("error client.Do in FetchTeamsBySeasonId: %w", err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("error io.ReadAll in FetchTeamsBySeasonId: %w", err)
	}

	if resp.StatusCode < 200 || resp.StatusCode > 299 {
		return nil, fmt.Errorf("unexpected status %s in FetchTeamsBySeasonId: %s", resp.Status, string(body))
	}

	var teamsBySeasonResponse TeamsBySeasonResponse
	if err := json.Unmarshal(body, &teamsBySeasonResponse); err != nil {
		return nil, fmt.Errorf("error json.Unmarshal in FetchTeamsBySeasonId: %w", err)
	}

	return &FetchTeamsBySeasonIdResp{
		Raw:   body,
		Typed: teamsBySeasonResponse,
	}, nil
}