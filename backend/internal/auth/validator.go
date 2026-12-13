package auth

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"time"

	"github.com/lestrrat-go/jwx/v3/jwa"
	"github.com/lestrrat-go/jwx/v3/jws"
	"github.com/lestrrat-go/jwx/v3/jwt"
)

const (
	clockSkew = 60 * time.Second // DEC-29
	nameClaim = "full-name"      // set by an Auth0 post-login Action (DEC-31)
)

// Auth0Validator verifies access tokens of one Auth0 tenant for one API.
type Auth0Validator struct {
	issuer   string
	audience string
	keys     *keyCache
	now      func() time.Time
}

// NewAuth0Validator makes no network call: keys are fetched on the first token.
func NewAuth0Validator(domain, audience string, logger *slog.Logger) *Auth0Validator {
	issuer := "https://" + domain + "/"
	return &Auth0Validator{
		issuer:   issuer,
		audience: audience,
		keys:     &keyCache{url: issuer + ".well-known/jwks.json", logger: logger},
		now:      time.Now,
	}
}

// Validate implements Validator.
func (v *Auth0Validator) Validate(ctx context.Context, token string) (User, error) {
	// 1. Read the header. Nothing in the token is trusted yet.
	msg, err := jws.Parse([]byte(token), jws.WithCompact())
	if err != nil || len(msg.Signatures()) != 1 {
		return User{}, errors.New("not a compact JWS")
	}
	header := msg.Signatures()[0].ProtectedHeaders()
	alg, _ := header.Algorithm()
	kid, _ := header.KeyID()
	// 2. We decide the algorithm, not the token.
	if alg != jwa.RS256() || kid == "" {
		return User{}, errors.New("token must be RS256 and name a key")
	}
	// 3. Find the tenant's public key.
	key, err := v.keys.key(ctx, kid)
	if err != nil {
		return User{}, err
	}
	// 4. Verify the signature, then the claims.
	claims, err := jwt.Parse([]byte(token),
		jwt.WithKey(jwa.RS256(), key),
		jwt.WithIssuer(v.issuer),
		jwt.WithAudience(v.audience),
		jwt.WithRequiredClaim(jwt.ExpirationKey), // jwx accepts a token without exp otherwise
		jwt.WithRequiredClaim(jwt.SubjectKey),
		jwt.WithAcceptableSkew(clockSkew),
		jwt.WithClock(jwt.ClockFunc(v.now)),
	)
	if err != nil {
		return User{}, fmt.Errorf("invalid token: %w", err)
	}
	// 5. Build the caller.
	sub, _ := claims.Subject()
	var name string
	if err := claims.Get(nameClaim, &name); err != nil || name == "" {
		name = sub
	}
	return User{Sub: sub, Name: name}, nil
}
