package main

import (
	"context"
	"database/sql"
	"slices"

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

func (s server) CreateEventType(ctx context.Context, req api.CreateEventTypeRequestObject) (api.CreateEventTypeResponseObject, error) {
	t, fields := validateEventType(*req.Body)

	// One transaction, so a type with the same id cannot be inserted between the check and the insert
	tx, err := s.db.BeginTx(ctx, nil)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback() }()

	// Checked next to the other fields, so every field error comes in one answer
	if _, bad := fields["id"]; !bad {
		var taken bool
		if err := tx.QueryRowContext(ctx, "SELECT EXISTS (SELECT 1 FROM event_types WHERE id = ?)", t.Id).Scan(&taken); err != nil {
			return nil, err
		}
		if taken {
			fields["id"] = "Тип с id «" + t.Id + "» уже есть"
		}
	}
	if len(fields) > 0 {
		return api.CreateEventType422JSONResponse(validationFailed(fields)), nil
	}

	if _, err := tx.ExecContext(ctx,
		"INSERT INTO event_types (id, title, description, duration_minutes) VALUES (?, ?, ?, ?)",
		t.Id, t.Title, t.Description, t.DurationMinutes,
	); err != nil {
		return nil, err
	}
	if err := tx.Commit(); err != nil {
		return nil, err
	}
	return api.CreateEventType201JSONResponse(t), nil
}

func (s server) GetWorkingTime(ctx context.Context, _ api.GetWorkingTimeRequestObject) (api.GetWorkingTimeResponseObject, error) {
	w, err := loadWorkingTime(ctx, s.db)
	if err != nil {
		return nil, err
	}
	return api.GetWorkingTime200JSONResponse(w), nil
}

func (s server) UpdateWorkingTime(ctx context.Context, req api.UpdateWorkingTimeRequestObject) (api.UpdateWorkingTimeResponseObject, error) {
	// The decoder takes any string as a weekday; an unknown one is a malformed request, as a wrong type is
	if slices.ContainsFunc(req.Body.Days, func(d api.Weekday) bool { return !d.Valid() }) {
		return api.UpdateWorkingTime400JSONResponse{Code: "bad_request", Message: "Некорректный запрос"}, nil
	}
	w, fields := validateWorkingTime(*req.Body)
	if len(fields) > 0 {
		return api.UpdateWorkingTime422JSONResponse(validationFailed(fields)), nil
	}
	if err := saveWorkingTime(ctx, s.db, w); err != nil {
		return nil, err
	}
	return api.UpdateWorkingTime200JSONResponse{Days: w.Days, From: w.From, To: w.To, TimeZone: ownerTimeZone}, nil
}
