// Splits text into words or letters that the CSS animates one by one.
export default function Split({ as: Tag = 'span', by = 'words', className, children }) {
  const words = children.split(' ')
  const total = by === 'chars' ? words.join('').length : words.length
  let i = 0
  return (
    <Tag className={className} data-split={by} style={{ '--n': total }} aria-label={Tag === 'span' ? undefined : children}>
      {words.map((word, w) => (
        <span key={w}>
          <span className="w" aria-hidden="true">
            {(by === 'chars' ? [...word] : [word]).map((part, k) => {
              const at = i++
              return <span key={k} className="u" style={{ '--i': at, '--d': at % 2 ? 1 : -1, '--c': at - (total - 1) / 2 }}>{part}</span>
            })}
          </span>
          {w < words.length - 1 && ' '}
        </span>
      ))}
    </Tag>
  )
}
