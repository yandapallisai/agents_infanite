// A fixed caption; useStory shows it between `from` and `to` on the scene timeline.
export default function Panel({ look, from, to, children }) {
  return <section className={`panel ${look}`} data-in={from.join()} data-out={to.join()}>{children}</section>
}
