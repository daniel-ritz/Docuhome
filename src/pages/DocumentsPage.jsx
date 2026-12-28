import { useState } from 'react'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import DocumentDialog, { fileIcon, fileNote } from '../components/DocumentDialog.jsx'
import Icon from '../components/Icon.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ProductFilters from '../components/ProductFilters.jsx'
import { useData } from '../context/DataContext.jsx'
import { DOC_KINDS, documentTitle, isImage } from '../lib/products.js'
import { t } from '../lib/i18n.js'

const kindOf = (file) => (DOC_KINDS[file.kind] ? file.kind : 'other')

function DocumentRow({ file, product, onOpen }) {
  const { fileUrl } = useData()
  const url = isImage(file) && fileUrl(file)
  return (
    <button
      type="button"
      onClick={onOpen}
      className="lift flex w-full min-w-0 items-center gap-md rounded-lg border border-outline-variant bg-surface p-3 text-start"
    >
      <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary-soft text-primary">
        {url ? <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Icon name={fileIcon(file)} size={26} />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-title-md text-on-surface">{documentTitle(file)}</span>
        <span className="truncate text-label-lg text-primary">{product.name}</span>
        <span className="truncate text-label-md text-on-surface-variant">{fileNote(file)}</span>
      </span>
      <Icon name="visibility" size={20} className="text-outline" />
    </button>
  )
}

// כל המסמכים של כל המוצרים במקום אחד
export default function DocumentsPage() {
  const { items } = useData()
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('all')
  const [opened, setOpened] = useState(null)

  const documents = [...items]
    .sort((a, b) => (b.created || 0) - (a.created || 0))
    .flatMap((product) => (product.files || []).map((file) => ({ file, product })))
  const text = query.trim().toLowerCase()
  const visible = documents.filter(
    ({ file, product }) =>
      (kind === 'all' || kindOf(file) === kind) &&
      (!text || [documentTitle(file), file.name, file.ai, product.name, product.store].join(' ').toLowerCase().includes(text)),
  )
  const kinds = Object.entries(DOC_KINDS)
    .filter(([id]) => documents.some((d) => kindOf(d.file) === id))
    .map(([id, name]) => ({ id, name }))

  return (
    <>
      <PageHeader
        title={t('מסמכים שמורים')}
        subtitle={t('כל הקבלות, תעודות האחריות והפוליסות, מכל המוצרים.')}
        actions={
          <Button to="/add" icon="add">
            {t('הוספת מוצר')}
          </Button>
        }
      />
      {documents.length > 0 && (
        <ProductFilters
          query={query}
          onQuery={setQuery}
          category={kind}
          onCategory={setKind}
          categories={kinds}
          placeholder={t('חיפוש לפי מסמך, מוצר או חנות...')}
        />
      )}
      {visible.length > 0 ? (
        <section className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-md">
          {visible.map((d, i) => (
            <DocumentRow key={d.file.path || i} {...d} onOpen={() => setOpened(d)} />
          ))}
        </section>
      ) : (
        <Card className="p-xl text-center text-on-surface-variant">
          {documents.length ? t('לא נמצאו מסמכים שמתאימים לחיפוש.') : t('עוד אין מסמכים. הוסיפו מוצר עם קבלה והיא תישמר כאן.')}
        </Card>
      )}
      {opened && <DocumentDialog {...opened} onClose={() => setOpened(null)} />}
    </>
  )
}
