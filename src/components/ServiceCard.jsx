import { useState } from 'react'
import Badge from './Badge.jsx'
import Card from './Card.jsx'
import ContactsPanel from './ContactsPanel.jsx'
import Icon from './Icon.jsx'
import RepairsPanel from './RepairsPanel.jsx'

// שתי לשוניות: טכנאים ושירות, והיסטוריית תיקונים
export default function ServiceCard({ product }) {
  const [tab, setTab] = useState('contacts')
  const tabs = [
    { id: 'contacts', icon: 'support_agent', text: 'טכנאים ושירות' },
    { id: 'repairs', icon: 'build', text: `היסטוריית תיקונים (${(product.repairs || []).length})` },
  ]
  return (
    <Card className="flex flex-col gap-lg p-md sm:p-lg">
      <div className="flex flex-wrap items-center justify-between gap-md border-b border-outline-variant pb-md">
        <div className="flex flex-wrap items-center gap-sm" role="tablist" aria-label="שירות ותיקונים">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-sm rounded-md px-md py-sm text-label-lg transition-colors duration-state ${tab === t.id ? 'bg-primary-soft text-on-primary-soft' : 'text-on-surface-variant hover:bg-surface-container'}`}
            >
              <Icon name={t.icon} size={18} />
              <span>{t.text}</span>
            </button>
          ))}
        </div>
        {(product.contacts || []).some((c) => c.auto) && (
          <Badge tone="neutral" icon="auto_awesome">
            חולץ אוטומטית מהמסמכים
          </Badge>
        )}
      </div>
      {tab === 'contacts' ? <ContactsPanel product={product} /> : <RepairsPanel product={product} />}
    </Card>
  )
}
