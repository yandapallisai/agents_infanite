// Splits text into words that the CSS raises into place one after another.
export default function Split({ as: Tag = 'span', className, children }) {
  const words = children.split(' ')
  return (
    <Tag className={className} data-split="" style={{ '--n': words.length }} aria-label={Tag === 'span' ? undefined : children}>
      {words.map((word, i) => (
        <span key={i} aria-hidden="true"><span className="w"><span className="u" style={{ '--i': i }}>{word}</span></span>{i < words.length - 1 && ' '}</span>
      ))}
    </Tag>
  )
}
