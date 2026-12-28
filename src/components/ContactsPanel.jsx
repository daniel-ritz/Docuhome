import { useState } from 'react'
import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import Dialog from './Dialog.jsx'
import { inputClass, Label, TextField } from './Field.jsx'
import Icon from './Icon.jsx'
import { rich, t } from '../lib/i18n.js'

// נשמרים במוצר בעברית, ומתורגמים רק בתצוגה
const ROLES = ['טכנאי', 'שירות יבואן רשמי', 'ספק / חנות', 'ביטוח']

function ContactCard({ contact, onRemove }) {
  return (
    <div className="flex min-w-0 flex-col justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-5">
      <div className="flex flex-col gap-xs">
        <div className="flex items-start justify-between gap-sm">
          <span className="text-label-md text-primary">{t(contact.role || 'איש קשר')}</span>
          <button type="button" onClick={onRemove} aria-label={t('מחיקת איש קשר')} className="-m-3 flex h-11 w-11 shrink-0 items-center justify-center text-outline hover:text-error">
            <Icon name="close" size={16} />
          </button>
        </div>
        <h3 className="break-words text-title-md text-on-surface">{contact.name}</h3>
        {contact.detail && <p className="text-body-md text-on-surface-variant">{contact.detail}</p>}
      </div>
      {contact.phone && (
        <a
          href={`tel:${String(contact.phone).replace(/[^\d+*]/g, '')}`}
          className="inline-flex items-center gap-sm py-xs font-mono text-mono-sm tabular-nums text-primary hover:underline"
        >
          <Icon name="call" size={18} />
          <span dir="ltr">{contact.phone}</span>
        </a>
      )}
    </div>
  )
}

export default function ContactsPanel({ product }) {
  const { updateItem } = useData()
  const toast = useToast()
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState(null)

  const change = async (fn, message) => {
    try {
      await updateItem(product.id, fn)
      toast(message)
    } catch {
      toast(t('השמירה נכשלה'))
    }
  }

  const remove = () => {
    const target = JSON.stringify(removing)
    setRemoving(null)
    change((p) => {
      const index = (p.contacts || []).findIndex((c) => JSON.stringify(c) === target)
      if (index >= 0) p.contacts.splice(index, 1)
    }, t('איש הקשר נמחק'))
  }

  const add = (form) => {
    const value = (name) => String(form.get(name)).trim()
    const contact = { role: value('role'), name: value('name'), phone: value('phone'), detail: value('detail') }
    if (!contact.name && !contact.phone) return toast(t('צריך לכתוב שם או טלפון'))
    setAdding(false)
    change((p) => {
      p.contacts = [...(p.contacts || []), contact]
    }, t('איש הקשר נשמר'))
  }

  return (
    <div className="grid grid-cols-1 gap-md md:grid-cols-3">
      {(product.contacts || []).map((contact, index) => (
        <ContactCard
          key={index}
          contact={contact}
          onRemove={() => setRemoving(contact)}
        />
      ))}
      <button
        type="button"
        onClick={() => setAdding(true)}
        className="flex min-h-[140px] flex-col items-center justify-center gap-sm rounded-lg border-2 border-dashed border-outline-variant p-5 text-primary hover:border-primary"
      >
        <Icon name="person_add" size={24} />
        <span className="text-label-lg">{t('הוספת טכנאי או שירות')}</span>
      </button>
      {removing && (
        <Dialog title={t('מחיקת איש קשר')} okText={t('כן, למחוק')} danger onClose={() => setRemoving(null)} onSubmit={remove}>
          <p className="text-body-lg">
            {rich('למחוק את {name} מאנשי הקשר של המוצר?', { name: <strong>{removing.name || removing.phone}</strong> })}
          </p>
        </Dialog>
      )}
      {adding && (
        <Dialog title={t('הוספת טכנאי או שירות')} okText={t('שמירה')} onClose={() => setAdding(false)} onSubmit={add}>
          <label className="flex flex-col gap-1.5">
            <Label>{t('סוג')}</Label>
            <select name="role" className={inputClass()}>
              {ROLES.map((role) => (
                <option key={role} value={role}>
                  {t(role)}
                </option>
              ))}
            </select>
          </label>
          <TextField label={t('שם')} name="name" />
          <TextField label={t('טלפון')} name="phone" type="tel" />
          <TextField label={t('הערה (שעות פעילות, תחום)')} name="detail" />
        </Dialog>
      )}
    </div>
  )
}
