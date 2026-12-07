package main

import (
	"log"
	"net/http"
)

const addr = ":8080"

func newRouter() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, _ *http.Request) {
		_, _ = w.Write([]byte("ok"))
	})
	return mux
}

func main() {
	log.Println("backend listening on", addr)
	log.Fatal(http.ListenAndServe(addr, newRouter()))
}
