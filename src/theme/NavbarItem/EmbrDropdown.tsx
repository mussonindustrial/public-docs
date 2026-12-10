import DropdownNavbarItem from '@theme/NavbarItem/DropdownNavbarItem'

export type EmbrDropdownItem = {
  label: string
  to: string
  active: boolean
}

export type EmbrDropdownPlacement = {
  position?: 'left' | 'right'
  mobile?: boolean
}

type EmbrDropdownProps = EmbrDropdownPlacement & {
  label: string
  items: EmbrDropdownItem[]
}

export function EmbrDropdown({ label, items, position, mobile }: EmbrDropdownProps) {
  return (
    <DropdownNavbarItem
      label={label}
      position={position}
      mobile={mobile}
      items={items.map((item) => ({
        label: item.label,
        to: item.to,
        isActive: () => item.active,
      }))}
    />
  )
}
