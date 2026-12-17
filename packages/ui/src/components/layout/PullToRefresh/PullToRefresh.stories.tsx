import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  AppShell,
  BottomNav,
  Button,
  CalendarIcon,
  ClockIcon,
  Container,
  Divider,
  Heading,
  Inline,
  PullToRefresh,
  Stack,
  Text,
  ZapIcon,
} from '@mitcsutt/kiln-ui'
import { useState } from 'react'
import { expect, fn, waitFor, within } from 'storybook/test'
import { storyRoot } from '#components/_story/storyRoot'

const meta = {
  title: 'UI/Layout/PullToRefresh',
  component: PullToRefresh,
  args: {
    onRefresh: fn(() => new Promise<void>((resolve) => setTimeout(resolve, 1200))),
    refreshing: false,
    disabled: false,
  },
  render: (args) => (
    <PullToRefresh {...args}>
      <Readings checkedAt="09:41" />
    </PullToRefresh>
  ),
} satisfies Meta<typeof PullToRefresh>

export default meta
type Story = StoryObj<typeof meta>

const KILNS = [
  { name: 'Kiln 1, the big Rohde', reading: '1,182°C', note: 'Glaze firing, segment 4 of 5' },
  { name: 'Kiln 2, the test kiln', reading: '948°C', note: 'Bisque, 52°C behind its plan' },
  { name: 'Kiln 3, the raku drum', reading: '24°C', note: 'Cool, unloaded at 07:15' },
]

function Readings({ checkedAt }: { checkedAt: string }) {
  return (
    <Stack gap={3}>
      <Text size="sm" tone="muted">
        Checked at {checkedAt}
      </Text>
      {KILNS.map((kiln) => (
        <Stack key={kiln.name} gap={1}>
          <Inline justify="between" gap={3}>
            <Text weight="medium">{kiln.name}</Text>
            <Text weight="strong">{kiln.reading}</Text>
          </Inline>
          <Text size="sm" tone="muted">
            {kiln.note}
          </Text>
        </Stack>
      ))}
    </Stack>
  )
}

/** Touches the element at `x`, `y`, as a finger would. Chromium builds real `Touch` objects. */
function touch(target: Element, type: 'touchstart' | 'touchmove' | 'touchend', y: number) {
  const point = new Touch({ identifier: 1, target, clientX: 120, clientY: y })
  target.dispatchEvent(
    new TouchEvent(type, {
      touches: type === 'touchend' ? [] : [point],
      changedTouches: [point],
      bubbles: true,
      cancelable: true,
    }),
  )
}

/** On a touch screen, pull the readings down from the top. Try `refreshing` and `disabled`. */
export const Playground: Story = {}

/**
 * Wrap the screen's content and pass `onRefresh` a function that returns a promise. Pull the
 * readings down on a touch screen: past the point where the indicator says "Release to
 * refresh", letting go refreshes them. The button runs the same refresh for a mouse or a
 * keyboard, and `refreshing` shows the same state while it does.
 */
export const Usage: Story = {
  tags: ['docs'],
  render: function Usage() {
    const [minute, setMinute] = useState(41)
    const [syncing, setSyncing] = useState(false)
    const refresh = () =>
      new Promise<void>((resolve) => setTimeout(resolve, 1200)).then(() => {
        setMinute((m) => (m + 1) % 60)
      })
    return (
      <PullToRefresh onRefresh={refresh} refreshing={syncing}>
        <Stack gap={4}>
          <Inline justify="between" align="center" gap={3}>
            <Heading level={3} size="lg">
              Kiln room
            </Heading>
            <Button
              variant="outline"
              size="sm"
              loading={syncing}
              onClick={() => {
                setSyncing(true)
                void refresh().finally(() => {
                  setSyncing(false)
                })
              }}
            >
              Refresh
            </Button>
          </Inline>
          <Readings checkedAt={`09:${String(minute).padStart(2, '0')}`} />
        </Stack>
      </PullToRefresh>
    )
  },
  play: async ({ canvasElement }) => {
    const root = storyRoot(canvasElement)
    const canvas = within(root)
    const ptr = root.querySelector<HTMLElement>('[data-state]')
    const target = await canvas.findByText('Kiln 2, the test kiln')
    await expect(ptr).toHaveAttribute('data-state', 'idle')

    touch(target, 'touchstart', 100)
    touch(target, 'touchmove', 160)
    await waitFor(() => expect(ptr).toHaveAttribute('data-state', 'pulling'))
    touch(target, 'touchmove', 420)
    await waitFor(() => expect(ptr).toHaveAttribute('data-state', 'armed'))
    touch(target, 'touchend', 420)
    await waitFor(() => expect(ptr).toHaveAttribute('data-state', 'refreshing'))
    await expect(canvas.getByRole('status')).toHaveTextContent('Refreshing')
    await waitFor(() => expect(ptr).toHaveAttribute('data-state', 'idle'), { timeout: 4000 })
    await expect(canvas.getByText('Checked at 09:42')).toBeInTheDocument()
  },
}

/** `refreshing` alone shows the refreshing state: the content held down and the spinner. */
export const Refreshing: Story = {
  args: { refreshing: true },
  play: async ({ canvasElement }) => {
    const canvas = within(storyRoot(canvasElement))
    await expect(canvas.getByRole('status')).toHaveTextContent('Refreshing')
  },
}

/**
 * Inside `AppShell.Main`, around the whole screen. Pulling works from anywhere on the screen
 * while it's scrolled to the top, and leaves the header and the bottom bar where they are.
 */
export const InAppShell: Story = {
  parameters: { layout: 'fullscreen' },
  render: function InAppShell() {
    const [minute, setMinute] = useState(41)
    return (
      <AppShell navBreakpoint="md">
        <AppShell.Header>
          <Container width="full">
            <Text weight="strong">Kiln room</Text>
          </Container>
        </AppShell.Header>
        <AppShell.Main>
          <PullToRefresh
            onRefresh={() =>
              new Promise<void>((resolve) => setTimeout(resolve, 1200)).then(() => {
                setMinute((m) => (m + 1) % 60)
              })
            }
          >
            <Container width="text">
              <Stack gap={5}>
                <Readings checkedAt={`09:${String(minute).padStart(2, '0')}`} />
                <Divider />
                {Array.from({ length: 8 }, (_, index) => (
                  <Text key={index} tone="muted">
                    {String(6 + index).padStart(2, '0')}:00 controller frame logged
                  </Text>
                ))}
              </Stack>
            </Container>
          </PullToRefresh>
        </AppShell.Main>
        <AppShell.BottomBar>
          <BottomNav position="static" hideAbove="md" label="Main">
            <BottomNav.Item href="#live" icon={<ZapIcon />} label="Live" active />
            <BottomNav.Item href="#schedule" icon={<CalendarIcon />} label="Schedule" />
            <BottomNav.Item href="#history" icon={<ClockIcon />} label="History" />
          </BottomNav>
        </AppShell.BottomBar>
      </AppShell>
    )
  },
}
