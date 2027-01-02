import { EMAIL, topics } from '../data/story.js'

// There is no server behind this site, so the form prepares an email in the visitor's own email app.
const send = (e) => {
  e.preventDefault()
  const f = new FormData(e.currentTarget), body = `${f.get('message')}\n\n${f.get('name')}\n${f.get('email')}`
  location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(f.get('topic'))}&body=${encodeURIComponent(body)}`
}

export default function Contact({ topic, setTopic }) {
  return (
    <section id="contact">
      <div className="talk">
        <h2>Let’s start a conversation.</h2>
        <p>Tell us what you would like AI to do for your business. You can also write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
        <form onSubmit={send}>
          <label>Name<input name="name" autoComplete="name" required /></label>
          <label>Email address<input name="email" type="email" autoComplete="email" required /></label>
          <label className="wide">I am interested in<select name="topic" value={topic} onChange={(e) => setTopic(e.target.value)}>{topics.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label className="wide">Message<textarea name="message" rows="3" required /></label>
          <button className="btn" type="submit">Write the email</button>
          <small>This opens your email app with everything filled in.</small>
        </form>
      </div>
    </section>
  )
}
