package main

import (
	"context"
	"database/sql"

	"github.com/vitalii88/ai-for-developers-project-386/backend/api"
)

// server implements the operations of the contract (api.StrictServerInterface)
type server struct {
	db *sql.DB
}

func (s server) ListEventTypes(ctx context.Context, _ api.ListEventTypesRequestObject) (api.ListEventTypesResponseObject, error) {
	rows, err := s.db.QueryContext(ctx, "SELECT id, title, description, duration_minutes FROM event_types ORDER BY rowid")
	if err != nil {
		return nil, err
	}
	defer func() { _ = rows.Close() }()

	list := api.ListEventTypes200JSONResponse{} // [] rather than null when there are no types
	for rows.Next() {
		var t api.EventType
		if err := rows.Scan(&t.Id, &t.Title, &t.Description, &t.DurationMinutes); err != nil {
			return nil, err
		}
		list = append(list, t)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return list, nil
}
