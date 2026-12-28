import PageHeader from '../components/PageHeader.jsx'
import ProductForm from '../components/ProductForm.jsx'
import ReceiptCard from '../components/ReceiptCard.jsx'
import { mainFile, useProductForm } from '../hooks/useProductForm.js'
import { emptyProduct } from '../lib/products.js'
import { t } from '../lib/i18n.js'

// מסך אחד להוספה: אפשר לסרוק קבלה, להקליד לבד, או גם וגם
export default function AddProductPage() {
  const form = useProductForm(emptyProduct)
  const receipt = mainFile(form.draft)
  return (
    <>
      <PageHeader title={t('הוספת מוצר')} subtitle={t('סרקו קבלה והפרטים יתמלאו לבד, או פשוט הקלידו אותם.')} />
      <div className="grid grid-cols-1 items-start gap-lg lg:grid-cols-12">
        <ReceiptCard form={form} receipt={receipt} />
        <ProductForm adding form={form} receipt={receipt} cancelTo="/" className="min-w-0 lg:col-span-7" />
      </div>
    </>
  )
}
