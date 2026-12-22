import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar'
import { Card, CardContent } from './ui/card'
import { initials } from '../lib/format'
import type { TeamMember } from '../types'

export function TeamMemberCard({ member }: { member: TeamMember }) {
  return (
    <Card className="group h-full overflow-hidden rounded-3xl border-slate-200 transition-all duration-300 hover:-translate-y-1 sm:hover:-rotate-1 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:rotate-0">
      <div className="flex justify-center bg-[#edf7ed] px-5 pt-7">
        <Avatar className="h-32 w-32 ring-4 ring-white shadow-md">
          <AvatarImage src={member.imageUrl || undefined} alt="" />
          <AvatarFallback className="bg-hub-primary-light text-2xl font-semibold text-hub-primary">{initials(member.name)}</AvatarFallback>
        </Avatar>
      </div>
      <CardContent className="p-5 text-center">
        <h3 className="font-landing text-lg font-medium text-hub-text">{member.name}</h3>
        <p className="mt-1 text-sm font-medium text-hub-primary">{member.title}</p>
        {member.bio ? <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-hub-muted">{member.bio}</p> : null}
      </CardContent>
    </Card>
  )
}
