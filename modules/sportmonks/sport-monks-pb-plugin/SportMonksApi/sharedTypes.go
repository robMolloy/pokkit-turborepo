package SportMonksApi

type apiResponse[T any] struct {
	Raw   any    `json:"raw"`
	Json  string `json:"json"`
	Typed T      `json:"typed"`
}
