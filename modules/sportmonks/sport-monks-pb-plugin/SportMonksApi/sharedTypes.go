package SportMonksApi

type TypedRawGeneric[T any] struct {
	Raw   any `json:"raw"`
	Typed T   `json:"typed"`
}
