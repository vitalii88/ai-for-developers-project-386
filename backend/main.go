package main

import (
	"log"
	"net/http"
)

func newServer() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, _ *http.Request) {
		_, _ = w.Write([]byte("ok"))
	})
	return mux
}

func main() {
	log.Println("backend listening on :8080")
	log.Fatal(http.ListenAndServe(":8080", newServer()))
}
