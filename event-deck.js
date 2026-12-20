// Deal without replacement. Keep the start and end of the evening predictable.
export function evening(first, pool, last, count, random = Math.random) {
  const deck = [...pool]
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return [first, ...deck.slice(0, count), last]
}

// One optional encounter at a time. Expired events never block the next one.
export function eventClock(deck, start = 3, stop = 232) {
  const slot = (stop - start) / deck.length
  const log = []
  let current = null, index = -1
  function advance(time) {
    const next = Math.min(deck.length, Math.floor((time - start) / slot))
    if (next <= index) return false
    index = next
    current = index < deck.length
      ? {id:deck[index], until:start + slot * (index + 1), stage:0}
      : null
    return true
  }
  function resolve(result) {
    if (!current) return
    log.push({id:current.id, ...result})
    current = null
  }
  return {advance, resolve, log, get current(){ return current }}
}
