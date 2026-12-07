package main

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestHealthRespondsOK(t *testing.T) {
	rec := httptest.NewRecorder()

	newRouter().ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/health", nil))

	if rec.Code != http.StatusOK {
		t.Fatalf("GET /health: status %d, want %d", rec.Code, http.StatusOK)
	}
}
