package main

import (
	"slices"
	"strconv"
	"time"

	openapi_types "github.com/oapi-codegen/runtime/types"

	"github.com/vitalii88/ai-for-developers-project-386/backend/api"
)

const (
	windowDays = 14 // the booking window, from today by the owner's date
	startStep  = 30 // minutes between the allowed starts, the same for every event type
)

// ownerLocation is ownerTimeZone from the time zone database; without it the server must not start
var ownerLocation = func() *time.Location {
	loc, err := time.LoadLocation(ownerTimeZone)
	if err != nil {
		panic(err)
	}
	return loc
}()

// interval is a span of time, end not included
type interval struct{ start, end time.Time }

// overlaps is the one rule of busy time: a slot overlapping a booking is busy, a booking overlapping another is a
// conflict, for bookings of any type. Intervals that only touch do not overlap.
func (a interval) overlaps(b interval) bool {
	return a.start.Before(b.end) && b.start.Before(a.end)
}

// bookingWindow lays out the 14 days of the booking window with the slots of eventType, in the owner's time zone.
// Starts go from the start of the working hours by startStep; the last slot ends no later than their end, and slots
// starting at or before now are left out. A slot that overlaps a booking of any type is busy; touching it is not.
func bookingWindow(w api.WorkingTime, eventType api.EventType, bookings []interval, now time.Time) []api.Day {
	from, to, length := minuteOfDay(w.From), minuteOfDay(w.To), int(eventType.DurationMinutes)
	y, m, d := now.In(ownerLocation).Date()
	days := make([]api.Day, windowDays)
	for i := range days {
		// Wall-clock times of the owner's day, normalised by time.Date: adding hours would shift them on the days the
		// clocks change. Working hours start at 03:00 or later, after the night change, so no slot falls into it.
		at := func(minute int) time.Time { return time.Date(y, m, d+i, 0, minute, 0, 0, ownerLocation) }
		date := at(0)
		days[i] = api.Day{Date: openapi_types.Date{Time: date}, Slots: []api.Slot{}}
		if !slices.Contains(w.Days, weekdays[(date.Weekday()+6)%7]) { // weekdays starts on Monday, time.Weekday on Sunday
			continue
		}
		for start := from; start+length <= to; start += startStep {
			s := api.Slot{Start: at(start), End: at(start + length)}
			if !s.Start.After(now) {
				continue
			}
			s.Free = !slices.ContainsFunc(bookings, interval{s.Start, s.End}.overlaps)
			days[i].Slots = append(days[i].Slots, s)
		}
	}
	return days
}

// offersStart reports whether a slot of the booking window, busy or free, starts at start: a booking anywhere else
// is slot_unavailable. It asks bookingWindow, so the check and the listed slots cannot disagree.
func offersStart(w api.WorkingTime, eventType api.EventType, now, start time.Time) bool {
	return slices.ContainsFunc(bookingWindow(w, eventType, nil, now), func(d api.Day) bool {
		return slices.ContainsFunc(d.Slots, func(s api.Slot) bool { return s.Start.Equal(start) })
	})
}

// minuteOfDay turns a validated "HH:MM", 24:00 included, into minutes from midnight
func minuteOfDay(hhmm string) int {
	h, _ := strconv.Atoi(hhmm[:2])
	m, _ := strconv.Atoi(hhmm[3:])
	return h*60 + m
}
