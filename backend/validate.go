package main

import (
	"regexp"
	"strings"
	"unicode"
	"unicode/utf8"

	"github.com/vitalii88/ai-for-developers-project-386/backend/api"
)

// The rules and texts match frontend/src/validation.ts; api/validation-cases.json holds the cases both pass

var slug = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// trim strips what JavaScript's String.prototype.trim strips: unicode.IsSpace without U+0085, plus U+FEFF
func trim(s string) string {
	return strings.TrimFunc(s, func(r rune) bool {
		return r == '\ufeff' || (unicode.IsSpace(r) && r != '\u0085')
	})
}

// textFits reports whether s holds 1 to maxChars characters; the caller trims it first
func textFits(s string, maxChars int) bool {
	n := utf8.RuneCountInString(s)
	return n >= 1 && n <= maxChars
}

// validationFailed is the 422 body: every field error at once, keyed by the JSON field name
func validationFailed(fields map[string]string) api.ApiError {
	return api.ApiError{Code: "validation_failed", Message: "Проверьте поля", Fields: &fields}
}

// validateEventType returns t with its strings trimmed and the field errors, empty when t is valid.
// A repeated id needs the database, so the handler checks it.
func validateEventType(t api.EventType) (api.EventType, map[string]string) {
	t.Id = trim(t.Id)
	t.Title = trim(t.Title)
	t.Description = trim(t.Description)

	fields := map[string]string{}
	if !slug.MatchString(t.Id) || len(t.Id) > 50 {
		fields["id"] = "Только строчные латинские буквы, цифры и дефис между ними, до 50 символов"
	}
	if !textFits(t.Title, 100) {
		fields["title"] = "Введите название, до 100 символов"
	}
	if !textFits(t.Description, 500) {
		fields["description"] = "Введите описание, до 500 символов"
	}
	if t.DurationMinutes < 5 || t.DurationMinutes > 1260 {
		fields["durationMinutes"] = "Целое число минут от 5 до 1260"
	}
	return t, fields
}
