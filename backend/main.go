package main

import (
	"cmp"
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"os"

	"github.com/vitalii88/ai-for-developers-project-386/backend/api"
)

// newHandler serves the API generated from the contract; every error answers with ApiError
func newHandler(db *sql.DB) http.Handler {
	mux := http.NewServeMux()
	strict := api.NewStrictHandlerWithOptions(server{db}, nil, api.StrictHTTPServerOptions{
		RequestErrorHandlerFunc:  badRequest,
		ResponseErrorHandlerFunc: internalError,
	})
	api.HandlerWithOptions(strict, api.StdHTTPServerOptions{BaseRouter: mux, ErrorHandlerFunc: badRequest})
	// The generated "METHOD /api/..." patterns are more specific, so this gets only unknown paths and methods
	mux.HandleFunc("/api/", func(w http.ResponseWriter, _ *http.Request) {
		writeError(w, http.StatusNotFound, "not_found", "Не найдено")
	})
	return mux
}

func badRequest(w http.ResponseWriter, _ *http.Request, _ error) {
	writeError(w, http.StatusBadRequest, "bad_request", "Некорректный запрос")
}

func internalError(w http.ResponseWriter, r *http.Request, err error) {
	log.Printf("%s %s: %v", r.Method, r.URL.Path, err)
	writeError(w, http.StatusInternalServerError, "internal_error", "Внутренняя ошибка сервера")
}

func writeError(w http.ResponseWriter, status int, code, message string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(api.ApiError{Code: code, Message: message})
}

func main() {
	db, err := openDB("data")
	if err != nil {
		log.Fatal(err)
	}
	addr := ":" + cmp.Or(os.Getenv("PORT"), "8080")
	log.Println("backend listening on", addr)
	log.Fatal(http.ListenAndServe(addr, newHandler(db)))
}
