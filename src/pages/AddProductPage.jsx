import { useLocation } from 'react-router-dom'
import Button from '../components/Button.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ProductForm from '../components/ProductForm.jsx'
import { useProductForm } from '../hooks/useProductForm.js'
import { emptyProduct } from '../lib/products.js'

export default function AddProductPage() {
  // ממסך הסריקה אפשר להגיע לכאן עם פרטים שכבר מולאו
  const { state } = useLocation()
  const form = useProductForm(() => state?.draft || emptyProduct())
  return (
    <>
      <PageHeader
        className="max-w-4xl"
        title="הוספת מוצר חדש"
        subtitle="הזינו את פרטי המוצר והעלו את הקבלה כדי לשמור את האחריות במקום בטוח."
        actions={
          <Button variant="secondary" to="/scan" icon="document_scanner" iconClass="text-primary">
            מילוי אוטומטי מסריקת קבלה
          </Button>
        }
      />
      <ProductForm form={form} cancelTo="/" />
    </>
  )
}
