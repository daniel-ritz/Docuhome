import Button from './Button.jsx'
import PageHeader from './PageHeader.jsx'

export default function ProductNotFound() {
  return (
    <PageHeader
      title="המוצר לא נמצא"
      actions={
        <Button variant="secondary" to="/">
          חזרה ללוח הבקרה
        </Button>
      }
    />
  )
}
