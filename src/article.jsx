import { mount } from './mount.jsx'
import Article from './pages/Article.jsx'
import './style.css'
import './about.css'
import './articles.css'

mount(<Article id={document.body.dataset.article} />)
