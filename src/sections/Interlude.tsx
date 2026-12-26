import Starlight from '../ui/Starlight'
import { quote } from '../data/data'
import './interlude.css'

const quoteWords = quote.split(' ')

export default function Interlude() {
  return (
    <div className="interlude">
      <img
        width="1680"
        height="647"
        decoding="async"
        src={import.meta.env.BASE_URL + 'summit.webp'}
        alt=""
      />
      <div className="starlight-mask" aria-hidden="true">
        <Starlight />
      </div>
      <div className="wrap">
        <p className="principle">
          {quoteWords.map((word, index) => (
            <span key={index}>{word} </span>
          ))}
        </p>
      </div>
    </div>
  )
}
