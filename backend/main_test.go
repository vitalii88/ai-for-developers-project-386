package main

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"slices"
	"testing"

	"github.com/vitalii88/ai-for-developers-project-386/backend/api"
)

var introCall = api.EventType{
	Id:              "intro-call",
	Title:           "Знакомство",
	Description:     "Короткий звонок, чтобы познакомиться и обсудить вашу задачу.",
	DurationMinutes: 30,
}

// startServer serves the handler main serves, on the SQLite database in dataDir
func startServer(t *testing.T, dataDir string) (*httptest.Server, *sql.DB) {
	t.Helper()
	db, err := openDB(dataDir)
	if err != nil {
		t.Fatalf("open database: %v", err)
	}
	t.Cleanup(func() { _ = db.Close() })
	srv := httptest.NewServer(newHandler(db))
	t.Cleanup(srv.Close)
	return srv, db
}

// request sends a bodiless request, checks the status and decodes the JSON body into out
func request(t *testing.T, method, url string, wantStatus int, out any) {
	t.Helper()
	req, err := http.NewRequest(method, url, nil)
	if err != nil {
		t.Fatal(err)
	}
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = resp.Body.Close() }()
	if resp.StatusCode != wantStatus {
		t.Fatalf("%s %s: status %d, want %d", method, url, resp.StatusCode, wantStatus)
	}
	if err := json.NewDecoder(resp.Body).Decode(out); err != nil {
		t.Fatalf("%s %s: decode body: %v", method, url, err)
	}
}

func listEventTypes(t *testing.T, srv *httptest.Server) []api.EventType {
	t.Helper()
	var got []api.EventType
	request(t, http.MethodGet, srv.URL+"/api/event-types", http.StatusOK, &got)
	return got
}

func TestEmptyDatabaseListsIntroCall(t *testing.T) {
	srv, _ := startServer(t, t.TempDir())

	if got := listEventTypes(t, srv); !slices.Equal(got, []api.EventType{introCall}) {
		t.Fatalf("event types: %+v, want only %+v", got, introCall)
	}
}

func TestRestartKeepsDataAndDoesNotSeedAgain(t *testing.T) {
	dir := t.TempDir()
	first, firstDB := startServer(t, dir)
	first.Close()
	_ = firstDB.Close()

	srv, _ := startServer(t, dir)

	if got := listEventTypes(t, srv); !slices.Equal(got, []api.EventType{introCall}) {
		t.Fatalf("event types after restart: %+v, want only %+v", got, introCall)
	}
}

func TestUnknownAPIRequestIsNotFound(t *testing.T) {
	srv, _ := startServer(t, t.TempDir())

	for _, tc := range []struct{ method, path string }{
		{http.MethodGet, "/api/no-such-thing"},
		// The path exists, the method does not
		{http.MethodDelete, "/api/event-types"},
	} {
		t.Run(tc.method+" "+tc.path, func(t *testing.T) {
			var got api.ApiError
			request(t, tc.method, srv.URL+tc.path, http.StatusNotFound, &got)
			if got.Code != "not_found" {
				t.Fatalf("code %q, want not_found", got.Code)
			}
		})
	}
}

func TestStorageFailureIsInternalError(t *testing.T) {
	srv, db := startServer(t, t.TempDir())
	_ = db.Close()

	var got api.ApiError
	request(t, http.MethodGet, srv.URL+"/api/event-types", http.StatusInternalServerError, &got)
	if got.Code != "internal_error" {
		t.Fatalf("code %q, want internal_error", got.Code)
	}
}
