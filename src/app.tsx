import { useMemo, useState } from 'preact/hooks'
import { CronExpressionParser } from 'cron-parser'
import { format } from 'date-fns'
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock3,
  FileText,
  Globe2,
  ListRestart,
  Play,
  TimerReset,
} from 'lucide-preact'

type Preset = {
  label: string
  value: string
}

const presets: Preset[] = [
  { label: 'Every 15 min', value: '*/15 * * * *' },
  { label: 'Weekday deploy', value: '30 9 * * 1-5' },
  { label: 'Nightly report', value: '0 2 * * *' },
  { label: 'Month close', value: '0 6 1 * *' },
]

const timezones = ['UTC', 'America/New_York', 'Europe/Berlin', 'Asia/Tokyo']
const baseDate = new Date('2026-06-26T12:00:00Z')

const describeExpression = (expression: string) => {
  const parts = expression.trim().split(/\s+/)
  if (parts.length !== 5) {
    return 'Expected five cron fields: minute hour day month weekday.'
  }

  const [minute, hour, day, month, weekday] = parts
  return `minute ${minute}, hour ${hour}, day ${day}, month ${month}, weekday ${weekday}`
}

const simulateRuns = (expression: string, timezone: string, count: number) => {
  try {
    const interval = CronExpressionParser.parse(expression, {
      currentDate: baseDate,
      tz: timezone,
    })
    const runs = Array.from({ length: count }, () => interval.next().toDate())
    return { runs, error: '' }
  } catch (error) {
    return { runs: [] as Date[], error: error instanceof Error ? error.message : 'Invalid cron expression' }
  }
}

export function App() {
  const [expression, setExpression] = useState('*/15 * * * *')
  const [timezone, setTimezone] = useState('UTC')
  const [runCount, setRunCount] = useState(12)
  const simulation = useMemo(() => simulateRuns(expression, timezone, runCount), [expression, runCount, timezone])
  const weekdayCounts = simulation.runs.reduce<Record<string, number>>((acc, run) => {
    const key = format(run, 'EEE')
    acc[key] = (acc[key] ?? 0) + 1
    return acc
  }, {})
  const intervals = simulation.runs.slice(1).map((run, index) => Math.round((run.getTime() - simulation.runs[index].getTime()) / 60000))
  const minInterval = intervals.length ? Math.min(...intervals) : 0
  const maxInterval = intervals.length ? Math.max(...intervals) : 0
  const bursty = minInterval > 0 && minInterval < 10
  const quietRuns = simulation.runs.filter((run) => {
    const hour = run.getHours()
    return hour < 6 || hour >= 22
  }).length

  const loadSample = async () => {
    const response = await fetch('/sample-cron.txt')
    setExpression((await response.text()).trim())
  }

  return (
    <main class="min-h-screen bg-[#f7f7f4] text-slate-950">
      <section class="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <header class="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-700 text-white">
              <CalendarClock size={24} />
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-700">Schedule reliability lab</p>
              <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">Preact Cron Schedule Simulator</h1>
            </div>
          </div>
          <button class="inline-flex items-center justify-center gap-2 rounded-md border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-800 hover:bg-indigo-100" type="button" onClick={loadSample}>
            <FileText size={16} />
            Load sample
          </button>
        </header>

        <section class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Next runs', value: simulation.runs.length, icon: Play },
            { label: 'Min interval', value: `${minInterval}m`, icon: TimerReset },
            { label: 'Max interval', value: `${maxInterval}m`, icon: ListRestart },
            { label: 'Timezone', value: timezone.replace('_', ' '), icon: Globe2 },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
                <div class="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-indigo-50 text-indigo-700">
                  <Icon size={18} />
                </div>
                <p class="text-sm text-slate-500">{item.label}</p>
                <p class="mt-1 truncate text-3xl font-semibold tracking-tight">{item.value}</p>
              </div>
            )
          })}
        </section>

        <section class="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)_340px]">
          <aside class="rounded-lg border border-slate-200 bg-white shadow-sm">
            <div class="border-b border-slate-200 p-4">
              <div class="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-950">
                <Clock3 size={16} />
                Cron expression
              </div>
              <input class="w-full rounded-md border border-slate-200 px-3 py-2 font-mono text-sm outline-none focus:border-indigo-600" value={expression} onInput={(event) => setExpression(event.currentTarget.value)} />
              <label class="mt-4 block">
                <span class="text-sm font-medium text-slate-700">Timezone</span>
                <select class="mt-2 w-full rounded-md border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-600" value={timezone} onChange={(event) => setTimezone(event.currentTarget.value)}>
                  {timezones.map((item) => <option value={item}>{item}</option>)}
                </select>
              </label>
              <div class="mt-4">
                <span class="text-sm font-medium text-slate-700">Forecast window</span>
                <div class="mt-2 grid grid-cols-3 gap-2">
                  {[8, 12, 24].map((item) => (
                    <button class={`rounded-md border px-3 py-2 text-sm font-semibold ${runCount === item ? 'border-indigo-600 bg-indigo-50 text-indigo-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`} type="button" onClick={() => setRunCount(item)}>
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div class="space-y-2 p-4">
              {presets.map((preset) => (
                <button class={`flex w-full items-center justify-between rounded-md border p-3 text-left ${expression === preset.value ? 'border-indigo-300 bg-indigo-50' : 'border-slate-200 hover:bg-slate-50'}`} type="button" onClick={() => setExpression(preset.value)}>
                  <span class="font-semibold text-slate-950">{preset.label}</span>
                  <span class="font-mono text-xs text-slate-500">{preset.value}</span>
                </button>
              ))}
            </div>
          </aside>

          <section class="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div class="flex items-center justify-between border-b border-slate-200 p-4">
              <div class="flex items-center gap-2 text-sm font-semibold text-slate-950">
                <CalendarClock size={16} />
                Next run calendar
              </div>
              <span class={`rounded-md px-2 py-1 text-xs font-semibold ${simulation.error ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{simulation.error ? 'Invalid' : 'Valid'}</span>
            </div>
            {simulation.error ? (
              <div class="flex items-center gap-2 border-b border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-700">
                <AlertTriangle size={17} />
                {simulation.error}
              </div>
            ) : null}
            <div class="thin-scrollbar overflow-auto">
              <table class="min-w-[640px] w-full border-collapse text-left text-sm">
                <thead class="bg-slate-50 text-xs uppercase tracking-[0.14em] text-slate-500">
                  <tr>
                    <th class="px-4 py-3">#</th>
                    <th class="px-4 py-3">Date</th>
                    <th class="px-4 py-3">Time</th>
                    <th class="px-4 py-3">Weekday</th>
                  </tr>
                </thead>
                <tbody>
                  {simulation.runs.map((run, index) => (
                    <tr class="border-t border-slate-100">
                      <td class="px-4 py-3 font-mono text-xs text-slate-500">{index + 1}</td>
                      <td class="px-4 py-3 font-semibold text-slate-950">{format(run, 'MMM d, yyyy')}</td>
                      <td class="px-4 py-3 font-mono text-xs text-indigo-700">{format(run, 'HH:mm:ss')}</td>
                      <td class="px-4 py-3 text-slate-600">{format(run, 'EEEE')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside class="grid gap-4">
            <div class="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div class="border-b border-slate-200 p-4 text-sm font-semibold text-slate-950">Expression notes</div>
              <div class="space-y-3 p-4">
                <div class="rounded-md border border-slate-200 p-3">
                  <p class="text-xs text-slate-500">Field mapping</p>
                  <p class="mt-1 text-sm font-semibold text-slate-950">{describeExpression(expression)}</p>
                </div>
                <div class={`rounded-md p-3 ${bursty ? 'bg-amber-50' : 'bg-emerald-50'}`}>
                  <div class={`flex items-center gap-2 text-sm font-semibold ${bursty ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {bursty ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
                    {bursty ? 'High-frequency schedule' : 'Cadence looks manageable'}
                  </div>
                </div>
                <div class={`rounded-md p-3 ${quietRuns > 0 ? 'bg-indigo-50' : 'bg-emerald-50'}`}>
                  <div class={`flex items-center gap-2 text-sm font-semibold ${quietRuns > 0 ? 'text-indigo-700' : 'text-emerald-700'}`}>
                    {quietRuns > 0 ? <Clock3 size={16} /> : <CheckCircle2 size={16} />}
                    {quietRuns > 0 ? `${quietRuns} quiet-hour runs` : 'No quiet-hour runs'}
                  </div>
                </div>
              </div>
            </div>

            <div class="rounded-lg border border-slate-200 bg-white shadow-sm">
              <div class="border-b border-slate-200 p-4 text-sm font-semibold text-slate-950">Weekday distribution</div>
              <div class="space-y-2 p-4">
                {Object.entries(weekdayCounts).map(([day, count]) => (
                  <div class="flex items-center gap-3">
                    <span class="w-10 text-xs font-semibold text-slate-500">{day}</span>
                    <div class="h-2 flex-1 rounded-full bg-slate-100">
                      <div class="h-full rounded-full bg-indigo-600" style={{ width: `${Math.max(10, (count / Math.max(...Object.values(weekdayCounts))) * 100)}%` }} />
                    </div>
                    <span class="w-6 text-right text-xs font-semibold text-slate-600">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>
      </section>
    </main>
  )
}
