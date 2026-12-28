// A squad drawn as a row of chairs, one for each player. A free chair says "Open".
import type { Squad } from '../../types'

type Props = { size: number; members: Squad['members']; myId?: number }

export function Chairs({ size, members, myId }: Props) {
  // If the café makes the team size smaller later, everybody who is already in still gets a chair
  const chairs = Array.from({ length: Math.max(size, members.length) }, (_, number) => members[number])

  return (
    <ul aria-label="Players in this squad" className="flex gap-1.5 sm:gap-2.5">
      {chairs.map((member, number) => (
        <li
          key={member?.id ?? `open-${number}`}
          title={member?.name}
          className={`grid h-[72px] min-w-0 flex-1 place-items-center rounded-t-[14px] rounded-b-control px-1 text-center text-base font-bold sm:h-[88px] sm:text-xl ${
            member ? 'bg-brand text-ink' : 'border-2 border-dashed border-dusk bg-white text-dusk'
          }`}
        >
          {/* First name only: five chairs must fit on a phone */}
          <span className="max-w-full truncate">{!member ? 'Open' : member.id === myId ? 'You' : member.name.split(' ')[0]}</span>
        </li>
      ))}
    </ul>
  )
}
