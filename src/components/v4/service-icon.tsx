/** Small icon tile for the "what's included" cards on the service pages. Decorative. */
import {
  Activity,
  BellRing,
  ChartColumn,
  Files,
  LayoutTemplate,
  ListChecks,
  ListFilter,
  MailOpen,
  MapPin,
  PencilLine,
  PhoneCall,
  Reply,
  Search,
  ShieldCheck,
  Smartphone,
  Star,
  Store,
  Target,
  Wallet,
  type LucideIcon,
} from "lucide-react"

import type { ServiceIcon as ServiceIconName } from "@/content/v4/service-pages"

const icons: Record<ServiceIconName, LucideIcon> = {
  bell: BellRing,
  chart: ChartColumn,
  contact: PhoneCall,
  edit: PencilLine,
  filter: ListFilter,
  health: Activity,
  list: ListChecks,
  mail: MailOpen,
  map: MapPin,
  pages: Files,
  phone: Smartphone,
  reply: Reply,
  search: Search,
  shield: ShieldCheck,
  star: Star,
  store: Store,
  target: Target,
  template: LayoutTemplate,
  wallet: Wallet,
}

export function ServiceIcon({ name }: { name: ServiceIconName }) {
  const Icon = icons[name]
  return (
    <span aria-hidden="true" className="mb-5 inline-flex size-12 items-center justify-center rounded-sk-button bg-sk-ink text-sk-paper">
      <Icon className="size-[22px]" strokeWidth={1.75} />
    </span>
  )
}
