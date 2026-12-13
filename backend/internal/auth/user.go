// Package auth verifies Auth0 access tokens and protects private routes.
package auth

import "context"

// User is the signed-in caller. Handlers see this type, never JWT claims.
type User struct {
	Sub  string
	Name string
}

type userKey struct{}

func withUser(ctx context.Context, u User) context.Context {
	return context.WithValue(ctx, userKey{}, u)
}

// UserFrom returns the caller that RequireJWT stored in the request context.
func UserFrom(ctx context.Context) (User, bool) {
	u, ok := ctx.Value(userKey{}).(User)
	return u, ok
}
