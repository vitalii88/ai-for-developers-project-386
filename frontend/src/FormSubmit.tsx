import { Alert, Button } from '@mantine/core'
import { useLayoutEffect, useRef } from 'react'

// The submit button of every form, with the notice of a failed send (network or server) above it
export default function FormSubmit({ busy, failed, children }: { busy: boolean; failed: boolean; children: string }) {
  const button = useRef<HTMLButtonElement>(null)
  const pressed = useRef(false)

  // loading disables the button, so a slow send is not sent twice; a disabled button loses the focus
  // to the page, and a send must not move it, so the button takes it back when the send ends
  useLayoutEffect(() => {
    if (busy) return
    if (pressed.current && document.activeElement === document.body) button.current?.focus()
    pressed.current = false
  }, [busy])

  return (
    <>
      {failed && <Alert color="red">Не удалось отправить. Попробуйте ещё раз.</Alert>}
      {/* White on the default blue.6 is 3.6:1, under WCAG AA; on blue.8 it is 5:1 */}
      <Button
        ref={button}
        type="submit"
        color="blue.8"
        loading={busy}
        onClick={(event) => (pressed.current = document.activeElement === event.currentTarget)}
      >
        {children}
      </Button>
    </>
  )
}
