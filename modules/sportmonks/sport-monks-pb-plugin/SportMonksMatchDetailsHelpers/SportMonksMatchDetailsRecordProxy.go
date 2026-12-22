package SportMonksMatchDetailsHelpers

import (
	"fmt"

	pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"
)

var _ pbCore.RecordProxy = (*SportMonksMatchDetailsRecordProxy)(nil)

type SportMonksMatchDetailsRecordProxy struct {
	pbCore.BaseRecordProxy
}

func (a *SportMonksMatchDetailsRecordProxy) LeagueId() string {
	return a.GetString("sportmonks_league_id")
}

func (a *SportMonksMatchDetailsRecordProxy) SetLeagueId(leagueId string) {
	a.Set("sportmonks_league_id", leagueId)
}

func (a *SportMonksMatchDetailsRecordProxy) SeasonId() string {
	return a.GetString("sportmonks_season_id")
}

func (a *SportMonksMatchDetailsRecordProxy) SetSeasonId(seasonId string) {
	a.Set("sportmonks_season_id", seasonId)
}

func (a *SportMonksMatchDetailsRecordProxy) FixtureId() string {
	return a.GetString("sportmonks_fixture_id")
}

func (a *SportMonksMatchDetailsRecordProxy) SetFixtureId(fixtureId string) {
	a.Set("sportmonks_fixture_id", fixtureId)
}

func (a *SportMonksMatchDetailsRecordProxy) HomeTeamId() string {
	return a.GetString("home_team_id")
}

func (a *SportMonksMatchDetailsRecordProxy) SetHomeTeamId(homeTeamId string) {
	a.Set("home_team_id", homeTeamId)
}

func (a *SportMonksMatchDetailsRecordProxy) AwayTeamId() string {
	return a.GetString("away_team_id")
}

func (a *SportMonksMatchDetailsRecordProxy) SetAwayTeamId(awayTeamId string) {
	a.Set("away_team_id", awayTeamId)
}

func (a *SportMonksMatchDetailsRecordProxy) HomeTeamScore() int {
	return a.GetInt("home_team_score")
}

func (a *SportMonksMatchDetailsRecordProxy) SetHomeTeamScore(homeTeamScore int) {
	a.Set("home_team_score", homeTeamScore)
}

func (a *SportMonksMatchDetailsRecordProxy) AwayTeamScore() int {
	return a.GetInt("away_team_score")
}

func (a *SportMonksMatchDetailsRecordProxy) SetAwayTeamScore(awayTeamScore int) {
	a.Set("away_team_score", awayTeamScore)
}

func (a *SportMonksMatchDetailsRecordProxy) HomeTeamGoals() string {
	return a.GetString("home_team_goals")
}

func (a *SportMonksMatchDetailsRecordProxy) SetHomeTeamGoals(homeTeamGoals string) {
	a.Set("home_team_goals", homeTeamGoals)
}

func (a *SportMonksMatchDetailsRecordProxy) AwayTeamGoals() string {
	return a.GetString("away_team_goals")
}

func (a *SportMonksMatchDetailsRecordProxy) SetAwayTeamGoals(awayTeamGoals string) {
	a.Set("away_team_goals", awayTeamGoals)
}

func (a *SportMonksMatchDetailsRecordProxy) PlayStatus() string {
	return a.GetString("play_status")
}

func (a *SportMonksMatchDetailsRecordProxy) SetPlayStatus(playStatus string) {
	a.Set("play_status", playStatus)
}

func (a *SportMonksMatchDetailsRecordProxy) MatchTime() string {
	return a.GetString("match_time")
}

func (a *SportMonksMatchDetailsRecordProxy) SetMatchTime(matchTime string) {
	a.Set("match_time", matchTime)
}

func CreateSportMonksMatchDetailsRecordProxy(app pbCore.App) (*SportMonksMatchDetailsRecordProxy, error) {
	collection, err := app.FindCollectionByNameOrId(SportMonksMatchDetailsCollectionName)
	if err != nil {
		return nil, fmt.Errorf("app.FindCollectionByNameOrId(%q): %w", SportMonksMatchDetailsCollectionName, err)
	}
	record := pbCore.NewRecord(collection)
	proxy := &SportMonksMatchDetailsRecordProxy{}
	proxy.SetProxyRecord(record)
	return proxy, nil
}

func ConvertUnproxiedRecordToSportMonksMatchDetailsRecordProxy(unproxiedRecord *pbCore.Record) SportMonksMatchDetailsRecordProxy {
	proxy := &SportMonksMatchDetailsRecordProxy{}
	proxy.SetProxyRecord(unproxiedRecord)
	return *proxy
}

func ConvertUnproxiedRecordsToSportMonksMatchDetailsRecordProxies(unproxiedRecords []*pbCore.Record) []SportMonksMatchDetailsRecordProxy {
	proxies := []SportMonksMatchDetailsRecordProxy{}
	for _, unproxiedRecord := range unproxiedRecords {
		proxies = append(proxies, ConvertUnproxiedRecordToSportMonksMatchDetailsRecordProxy(unproxiedRecord))
	}
	return proxies
}
