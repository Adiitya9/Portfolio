import { quote } from '../content/profile'
import Artwork from '../ui/Artwork'
import Starlight from '../ui/Starlight'
import './interlude.css'

const quoteWords = quote.split(' ')

export default function Interlude() {
  return (
    <div className="interlude">
      <Artwork file="summit-hd.webp" fallback="summit.webp" width={2022} height={778} />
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
