import { useData } from '../context/DataContext.jsx'
import { getCategory, productPhoto } from '../lib/products.js'
import Icon from './Icon.jsx'

// תמונת המוצר, או במה מוארת עם אייקון הקטגוריה כשאין תמונה
export default function ProductMedia({ product, alt = '', iconSize = 64 }) {
  const { fileUrl } = useData()
  const photo = productPhoto(product)
  const url = photo && fileUrl(photo)
  if (url)
    return (
      <img
        src={url}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-enter group-hover:scale-105"
      />
    )
  return (
    <div className="card-media relative flex h-full w-full items-center justify-center text-primary">
      <span className="media-stage" aria-hidden="true" />
      <Icon
        name={getCategory(product.cat).icon}
        size={iconSize}
        className="media-icon relative transition-transform duration-enter group-hover:-translate-y-1 group-hover:scale-110"
      />
    </div>
  )
}
