// A fixed caption; useStory shows it between `from` and `to` on the scroll timeline.
export default function Panel({ id, look, from, to, children }) {
  return <section id={id} className={`panel ${look}`} data-in={from.join()} data-out={to.join()}>{children}</section>
}
