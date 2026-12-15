import { calculateWaiverCloseTime } from './waiverWindowCalculation'
import {
    getSkipMessage,
    getWaiverRunStatus,
    type WaiverWindow,
    type WaiverRunRecord
} from './waiverWindowStatus'

// Saturday 2pm kickoff (19:00Z). The window closes 2 hours earlier, at 17:00Z.
const kickoff = new Date('2026-10-10T19:00:00Z')
const window: WaiverWindow = {
    closesAt: calculateWaiverCloseTime(kickoff),
    gameweekStart: kickoff,
}

const at = (iso: string) => new Date(iso)

const automationRun: WaiverRunRecord = {
    processedAt: at('2026-10-10T17:05:00Z'),
    processedBy: null,
}

const adminRun: WaiverRunRecord = {
    processedAt: at('2026-10-10T17:40:00Z'),
    processedBy: { id: 'user_1', username: 'jimmy' },
}

describe('getWaiverRunStatus', () => {
    describe('before the window opens', () => {
        it('is waiting, with the open time, one minute before the close time', () => {
            expect(getWaiverRunStatus(at('2026-10-10T16:59:00Z'), window, null)).toEqual({
                state: 'waiting',
                opensAt: window.closesAt,
                runAllowed: false,
            })
        })
    })

    describe('while the window is open and nothing has run', () => {
        it('is overdue by 0 minutes and allowed exactly at the close time', () => {
            expect(getWaiverRunStatus(at('2026-10-10T17:00:00Z'), window, null)).toEqual({
                state: 'overdue',
                minutesLate: 0,
                runAllowed: true,
            })
        })

        it('reports minutes late inside the window', () => {
            expect(getWaiverRunStatus(at('2026-10-10T18:03:00Z'), window, null)).toEqual({
                state: 'overdue',
                minutesLate: 63,
                runAllowed: true,
            })
        })

        it('rounds partial minutes down', () => {
            expect(getWaiverRunStatus(at('2026-10-10T17:01:59Z'), window, null)).toMatchObject({
                state: 'overdue',
                minutesLate: 1,
            })
        })

        it('is still overdue one minute before kickoff', () => {
            expect(getWaiverRunStatus(at('2026-10-10T18:59:00Z'), window, null)).toMatchObject({
                state: 'overdue',
                runAllowed: true,
            })
        })

        it('works for an early-kickoff week, where the window opens at 5 PM the day before', () => {
            const earlyKickoff = at('2026-10-10T12:00:00Z')
            const earlyWindow: WaiverWindow = {
                closesAt: calculateWaiverCloseTime(earlyKickoff),
                gameweekStart: earlyKickoff,
            }
            expect(getWaiverRunStatus(at('2026-10-09T23:00:00Z'), earlyWindow, null)).toEqual({
                state: 'overdue',
                minutesLate: 60,
                runAllowed: true,
            })
        })
    })

    describe('when the window has ended or does not exist', () => {
        it('has no window exactly at kickoff', () => {
            expect(getWaiverRunStatus(at('2026-10-10T19:00:00Z'), window, null)).toEqual({
                state: 'no-window',
                runAllowed: false,
            })
        })

        it('has no window after kickoff', () => {
            expect(getWaiverRunStatus(at('2026-10-10T21:00:00Z'), window, null)).toMatchObject({
                state: 'no-window',
            })
        })

        it('has no window when there is no upcoming gameweek', () => {
            expect(getWaiverRunStatus(at('2026-10-10T17:30:00Z'), null, null)).toEqual({
                state: 'no-window',
                runAllowed: false,
            })
        })

        it('has no window after kickoff even if a run was recorded', () => {
            expect(getWaiverRunStatus(at('2026-10-10T20:00:00Z'), window, automationRun)).toMatchObject({
                state: 'no-window',
            })
        })
    })

    describe('when the window has already been run', () => {
        it('is done by the automation when no user is recorded', () => {
            expect(getWaiverRunStatus(at('2026-10-10T17:30:00Z'), window, automationRun)).toEqual({
                state: 'done',
                ranAt: automationRun.processedAt,
                ranBy: { kind: 'automation' },
                runAllowed: false,
            })
        })

        it('is done by a named admin when a user is recorded', () => {
            expect(getWaiverRunStatus(at('2026-10-10T18:00:00Z'), window, adminRun)).toEqual({
                state: 'done',
                ranAt: adminRun.processedAt,
                ranBy: { kind: 'admin', id: 'user_1', username: 'jimmy' },
                runAllowed: false,
            })
        })

        it('is done even if the run is somehow recorded before the close time', () => {
            expect(getWaiverRunStatus(at('2026-10-10T16:00:00Z'), window, automationRun)).toMatchObject({
                state: 'done',
                runAllowed: false,
            })
        })
    })
})

describe('getSkipMessage', () => {
    it('says why nothing was processed for each state', () => {
        expect(getSkipMessage({ state: 'no-window', runAllowed: false })).toMatch(/no upcoming/i)
        expect(getSkipMessage({ state: 'waiting', opensAt: new Date(), runAllowed: false })).toMatch(/not open yet/i)
        expect(
            getSkipMessage({ state: 'done', ranAt: new Date(), ranBy: { kind: 'automation' }, runAllowed: false })
        ).toMatch(/already run/i)
    })
})
