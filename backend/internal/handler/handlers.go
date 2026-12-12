package handler

// Handlers holds the settings the handlers need. Health has no dependencies and stays
// a plain function.
type Handlers struct {
	appName string
}

// New returns the handlers. The caller passes a usable name: config applies the default.
func New(appName string) *Handlers {
	return &Handlers{appName: appName}
}
