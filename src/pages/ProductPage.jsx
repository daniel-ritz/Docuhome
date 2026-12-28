import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { StatusBadge } from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import Dialog from '../components/Dialog.jsx'
import DocumentsCard from '../components/DocumentsCard.jsx'
import Icon from '../components/Icon.jsx'
import ProductNotFound from '../components/ProductNotFound.jsx'
import ProductPhoto from '../components/ProductPhoto.jsx'
import ServiceCard from '../components/ServiceCard.jsx'
import ValidityCard from '../components/ValidityCard.jsx'
import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { rich, t } from '../lib/i18n.js'

function ProductDetails({ product }) {
  const { deleteItem } = useData()
  const toast = useToast()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [deleting, setDeleting] = useState(false)

  const remove = async () => {
    setDeleting(false)
    try {
      await deleteItem(product.id)
      toast(t('המוצר נמחק'))
      navigate('/', { replace: true })
    } catch {
      toast(t('המחיקה נכשלה'))
    }
  }

  const policy = (product.insCo || t('פוליסה')) + (product.insNo ? ` • ${product.insNo}` : '')

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex min-w-0 flex-col gap-sm">
          <Link
            to={`/${state?.dashboardSearch || ''}`}
            className="inline-flex w-fit items-center gap-1.5 text-label-lg text-primary hover:underline"
          >
            <Icon name="arrow_forward" size={18} className="ltr:rotate-180" />
            <span>{t('חזרה ללוח הבקרה')}</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="min-w-0 break-words font-heading text-headline-md text-on-surface sm:text-headline-lg">
              {product.name}
            </h1>
            <StatusBadge endDate={product.warEnd} />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" to={`/product/${product.id}/edit`} icon="edit" iconSize={18}>
            {t('עריכת מוצר')}
          </Button>
          <Button variant="dangerSoft" icon="delete" iconSize={18} onClick={() => setDeleting(true)}>
            {t('מחיקה')}
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-lg lg:grid-cols-12">
        <ProductPhoto product={product} />
        <div className="flex min-w-0 flex-col gap-lg lg:col-span-5">
          <ValidityCard title={t('תוקף אחריות')} subtitle={t('סיום האחריות')} startDate={product.buyDate} endDate={product.warEnd} />
          {(product.insEnd || product.insCo) && <ValidityCard title={t('ביטוח')} subtitle={policy} endDate={product.insEnd} />}
          <DocumentsCard product={product} />
        </div>
      </div>

      <ServiceCard product={product} />

      {product.notes && (
        <Card className="flex flex-col gap-sm p-md sm:p-lg">
          <h2 className="font-heading text-headline-sm">{t('הערות')}</h2>
          <p className="whitespace-pre-wrap break-words text-body-md text-on-surface-variant">{product.notes}</p>
        </Card>
      )}

      {deleting && (
        <Dialog title={t('מחיקת מוצר')} okText={t('כן, למחוק')} danger onClose={() => setDeleting(false)} onSubmit={remove}>
          <p className="text-body-lg">
            {rich('למחוק את {name} ואת כל המסמכים שלו?', { name: <strong>{product.name}</strong> })}
          </p>
        </Dialog>
      )}
    </>
  )
}

export default function ProductPage() {
  const { id } = useParams()
  const product = useData().items.find((i) => i.id === id)
  return product ? <ProductDetails key={id} product={product} /> : <ProductNotFound />
}
