package auth

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"sync"
	"time"

	"github.com/lestrrat-go/jwx/v3/jwk"
)

const (
	keysMaxAge   = 15 * time.Minute // refetch after this, so a removed key stops working
	fetchPause   = time.Minute      // at most one fetch attempt per pause
	fetchTimeout = 5 * time.Second
)

var errUnknownKey = errors.New("unknown signing key")

// keyCache holds the tenant's public keys (JWKS). It fetches on first use.
type keyCache struct {
	url    string
	logger *slog.Logger

	mu        sync.Mutex
	set       jwk.Set
	fetchedAt time.Time
	triedAt   time.Time
}

func (c *keyCache) key(ctx context.Context, kid string) (jwk.Key, error) {
	c.mu.Lock()
	defer c.mu.Unlock()

	key, found := c.lookup(kid)
	stale := !found || time.Since(c.fetchedAt) > keysMaxAge
	if stale && time.Since(c.triedAt) >= fetchPause {
		if err := c.fetch(ctx); err != nil {
			// Keep the old keys: a short Auth0 outage must not sign everyone out.
			c.logger.WarnContext(ctx, "fetch signing keys failed", "url", c.url, "error", err)
		}
		key, found = c.lookup(kid)
	}
	if !found {
		return nil, errUnknownKey
	}
	return key, nil
}

func (c *keyCache) lookup(kid string) (jwk.Key, bool) {
	if c.set == nil {
		return nil, false
	}
	return c.set.LookupKeyID(kid)
}

func (c *keyCache) fetch(ctx context.Context) error {
	c.triedAt = time.Now()
	// A client that hangs up must not cancel a fetch that other requests wait for.
	ctx, cancel := context.WithTimeout(context.WithoutCancel(ctx), fetchTimeout)
	defer cancel()
	set, err := jwk.Fetch(ctx, c.url)
	if err != nil {
		return fmt.Errorf("fetch %s: %w", c.url, err)
	}
	c.set, c.fetchedAt = set, time.Now()
	return nil
}
