import { afterEach, describe, expect, it } from 'vitest'
import { setLocale } from '@/i18n'
import { useSquadStore } from '@/stores/squad'
import { fixtureMember } from '@/test/fighters'
import { mountWithApp } from '@/test/mountWithApp'
import SquadPage from './SquadPage.vue'

afterEach(() => {
  document.body.innerHTML = ''
  setLocale('en')
})

describe('squad page', () => {
  it('invites to find fighters when the squad is empty', async () => {
    const { wrapper } = await mountWithApp(SquadPage)

    expect(wrapper.text()).toContain('Your squad is empty')
    expect(wrapper.get('.squad__empty a').attributes('href')).toBe('/')
    expect(wrapper.findAll('.slot--open')).toHaveLength(6)
    expect(wrapper.find('.squad__total').exists()).toBe(false)
  })

  it('adds up the squad’s power level, in the interface language', async () => {
    const { wrapper } = await mountWithApp(SquadPage)
    const squad = useSquadStore()
    squad.add(fixtureMember('Goku', 'Kakarot', { value: 3e9, googolplex: false }))
    squad.add(fixtureMember('Vegeta', 'Prince', { value: 1.5e9, googolplex: false }))
    await wrapper.vm.$nextTick()
    expect(wrapper.get('.squad__total dt').text()).toBe('Total power')
    expect(wrapper.get('.squad__total dd').text()).toBe('4.5 billion')

    setLocale('fr')
    await wrapper.vm.$nextTick()
    expect(wrapper.get('.squad__total dd').text()).toBe('4,5 milliards')
  })

  it('shows each member with nickname and power, and the open slots', async () => {
    const { wrapper } = await mountWithApp(SquadPage)
    const squad = useSquadStore()
    squad.add(fixtureMember('Goku', 'Kakarot', { value: 3e9, googolplex: false }))
    squad.add(fixtureMember('Vegeta', 'Prince'))
    await wrapper.vm.$nextTick()

    const slots = wrapper.findAll('.slot:not(.slot--open)')
    expect(slots).toHaveLength(2)
    expect(slots[0]!.text()).toContain('Kakarot')
    expect(slots[0]!.text()).toContain('3 billion')
    expect(slots[0]!.get('a').attributes('href')).toBe('/fighters/1')
    expect(slots[0]!.get('img').attributes('style')).toContain('--fc-face-y') // framed as in the list
    expect(wrapper.findAll('.slot--open')).toHaveLength(4)
    expect(wrapper.get('.squad__count').text()).toBe('2 of 6 fighters')
  })

  it('removes a member, says so, and keeps focus on the page', async () => {
    const { wrapper } = await mountWithApp(SquadPage)
    const squad = useSquadStore()
    squad.add(fixtureMember('Vegeta', 'Prince'))
    await wrapper.vm.$nextTick()

    await wrapper.get('button[aria-label="Remove Prince"]').trigger('click')

    expect(squad.members).toEqual([])
    expect(wrapper.get('[role="status"]').text()).toBe('Prince left the squad.')
    expect(document.activeElement?.tagName).toBe('H1')
  })
})
