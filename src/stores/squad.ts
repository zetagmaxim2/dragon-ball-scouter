import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { cleanNickname, isNicknameTaken, joinBlocker, SQUAD_SIZE, type SquadMember } from '@/domain/squad'

export const useSquadStore = defineStore('squad', () => {
  const members = ref<SquadMember[]>([])

  const isFull = computed(() => members.value.length >= SQUAD_SIZE)

  function memberFor(fighterId: number): SquadMember | undefined {
    return members.value.find((member) => member.fighterId === fighterId)
  }

  /** Adds a member, unless that would break a squad rule. The form checks first; this is the guard. */
  function add(member: SquadMember): boolean {
    const nickname = cleanNickname(member.nickname)
    if (!nickname || joinBlocker(members.value, member.fighterId) || isNicknameTaken(members.value, nickname)) {
      return false
    }
    members.value.push({ ...member, nickname })
    return true
  }

  function remove(fighterId: number) {
    members.value = members.value.filter((member) => member.fighterId !== fighterId)
  }

  return { members, isFull, memberFor, add, remove }
})
