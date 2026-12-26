const form = document.getElementById('searchForm')
const input = document.getElementById('searchInput')

form.addEventListener('submit', (e) => {
  e.preventDefault()
  const q = (input.value || '').trim()
  const base = 'https://rohanjsinha.github.io/'
  let url = base
  if (/^\d{5}$/.test(q)) {
    url = base + '?t=' + encodeURIComponent(q)
  } else if (q) {
    url = base + '?q=' + encodeURIComponent(q)
  }
  window.open(url, '_blank', 'noopener,noreferrer')
})
