import { useParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader.jsx'
import ProductForm from '../components/ProductForm.jsx'
import ProductNotFound from '../components/ProductNotFound.jsx'
import { useData } from '../context/DataContext.jsx'
import { useProductForm } from '../hooks/useProductForm.js'
import { emptyProduct } from '../lib/products.js'
import { t } from '../lib/i18n.js'

function EditForm({ product }) {
  const form = useProductForm(() => ({ ...emptyProduct(), ...structuredClone(product) }))
  return (
    <>
      <PageHeader className="max-w-4xl" title={t('עריכת מוצר')} subtitle={t('עדכנו את הפרטים ושמרו.')} />
      <ProductForm form={form} cancelTo={`/product/${product.id}`} />
    </>
  )
}

export default function EditProductPage() {
  const { id } = useParams()
  const product = useData().items.find((i) => i.id === id)
  return product ? <EditForm key={id} product={product} /> : <ProductNotFound />
}
