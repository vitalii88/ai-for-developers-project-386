import "@typespec/http";

using TypeSpec.Http;

// Operation names become operationIds, and so the SDK function names (listEventTypes)
@service(#{ title: "Запись на звонок" })
@route("/api")
namespace CallBooking;

@doc("Ошибка API. Клиент выбирает ветку по code, message — для тех, кто вызывает API напрямую.")
model ApiError {
  code: string;
  message: string;

  @doc("Только у validation_failed: имя поля JSON → текст ошибки.")
  fields?: Record<string>;
}

model EventType {
  @doc("Slug: строчные латинские буквы и цифры, дефис только между ними.")
  @pattern("^[a-z0-9]+(-[a-z0-9]+)*$")
  @maxLength(50)
  id: string;

  @doc("Пробелы по краям обрезаются, длина считается после обрезки.")
  @minLength(1)
  @maxLength(100)
  title: string;

  @doc("Пробелы по краям обрезаются, длина считается после обрезки. Переносы строк сохраняются.")
  @minLength(1)
  @maxLength(500)
  description: string;

  @minValue(5)
  @maxValue(1260)
  durationMinutes: int32;
}

@doc("Типы событий в порядке создания.")
@route("/event-types")
@get
op listEventTypes(): EventType[];
