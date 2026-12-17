package SportMonksSharedHelpers

import pbCore "ganigeorgiev.com/pocketbase/pocketbase/core"

const (
	ResponseStatusPending = "pending"
	ResponseStatusSuccess = "success"
	ResponseStatusFailed  = "failed"
)

// SportMonksApiResponseRecordProxy is implemented by each sportMonks *ResponseRecordProxy type.
type SportMonksApiResponseRecordProxy interface {
	pbCore.Model
	SetStatus(status string)
	SetRequestRelationId(requestRelationId string)
	SetRawData(rawData any)
}