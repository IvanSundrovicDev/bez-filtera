export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const area = document.createElement('textarea')
      area.value = text
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.focus()
      area.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(area)
      return ok
    } catch {
      return false
    }
  }
}

export function roomUrl(code: string) {
  return `${window.location.origin}/soba/${code}`
}

export async function shareRoom(code: string): Promise<'shared' | 'copied' | 'cancelled' | 'failed'> {
  const url = roomUrl(code)
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: 'Bez Filtera',
        text: `Uleti u moju sobu. Kod: ${code}`,
        url,
      })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
    }
  }
  return (await copyText(url)) ? 'copied' : 'failed'
}
